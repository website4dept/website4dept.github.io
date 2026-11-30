/* =====================================================================
   Book a seminar hall or classroom — the public form
   =====================================================================
   Talks to backend/bookings.py through /api/bookings/open/...
   Anyone in the department may use it, but only with the official e-mail
   address the department already holds for them. A six-digit code sent to
   that address finishes the request, so nobody can book in another
   person's name.

   This page needs the portal server. On the GitHub copy of the website
   there is no server, so the form explains that instead of failing.
   ===================================================================== */
(function(){
  'use strict';

  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const wrap = $('#bkFormWrap');
  if (!wrap) return;

  let CFG = null, TICKET = null, LAST = null;

  /* The sentence the office asked for, word for word. It is the headline of
     every red notice on this page, and the backend sends the same words back
     when it refuses a request, so the two can be compared. */
  const SORRY = 'Online booking is not available at this moment. ' +
                'Please contact the department office for offline booking.';

  /* How long to wait for the department server before telling the visitor it is
     too slow. Nothing in this form is slow by nature - the heaviest call reads
     one month of one room - so anything past this is a server in trouble, and
     saying so beats a page that sits there doing nothing. */
  const WAIT_MS = 8000;

  /* The three kinds of trouble the page reports, all with the same red notice:
       slow   the server answered too slowly, or not at all in time
       down   no answer at all - the service is restarting or stopped
       nosrv  there is no server behind this copy of the site (the GitHub
              preview), so /api/ is simply not there
     A 403 carrying the office's own message is NOT trouble: it means the form
     has been switched off on purpose, and it is handled where it is raised. */
  const fail = kind => Object.assign(new Error(kind), {trouble: kind});

  async function api(method, path, body){
    let res;
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), WAIT_MS);
    try {
      res = await fetch('api/bookings/open' + path, {
        method, headers: {'Content-Type': 'application/json'},
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: stop.signal
      });
    } catch (e){
      throw fail(e && e.name === 'AbortError' ? 'slow' : 'down');
    } finally {
      clearTimeout(timer);
    }
    let data = null;
    if ((res.headers.get('content-type') || '').includes('application/json')) data = await res.json();
    if (!res.ok){
      // nginx hands these back while the Python service is restarting
      if (res.status === 502 || res.status === 503) throw fail('down');
      if (res.status === 504) throw fail('slow');
      if (res.status === 404 || res.status === 405) throw fail('nosrv');
      // the office switched the form off while this page was open
      if (res.status === 403 && data && data.error === SORRY) throw fail('off');
      throw new Error((data && data.error) || ('Request failed (' + res.status + ').'));
    }
    return data;
  }

  function say(msg, kind){
    const el = $('#bkStatus');
    if (!msg){ el.hidden = true; return; }
    el.className = 'rb-status' + (kind ? ' is-' + kind : '');
    el.innerHTML = msg;
    el.hidden = false;
    el.scrollIntoView({block: 'center', behavior: 'smooth'});
  }

  /* The one red notice, used for every reason the form cannot be used. The
     headline sentence is deliberately identical in all cases: whatever has gone
     wrong, what the visitor has to DO is the same. Only the line underneath
     says which it was. */
  function notice(why, extra){
    return '<div class="rb-alert" role="alert">' +
      '<p class="rb-alert-main">' + SORRY + '</p>' +
      (why ? '<p class="rb-alert-why">' + why + '</p>' : '') +
      (extra ? '<p class="rb-alert-note">' + esc(extra) + '</p>' : '') +
      '<p class="rb-alert-how">Department office &mdash; see <a href="contact.html">Contact Us</a> ' +
      'for the telephone number and the room.</p></div>';
  }

  const WHY = {
    slow: 'The department server is responding too slowly to take a request just now. ' +
          'It is usually busy for a few minutes at a time, so trying again shortly often works.',
    down: 'The booking system is not responding. It is usually restarting, and comes back ' +
          'within a few minutes.',
    nosrv: 'The booking system runs on the department server. This page is being served from ' +
           'the public copy of the website, which cannot take requests.'
  };

  /* Replaces the whole form area. Used when there is nothing to show but the
     notice - no server, or a server that will not answer. */
  function trouble(kind){
    // Switched off mid-session: load the page again and it comes back in
    // switched-off form, red notice and calendar, with nothing drawn twice.
    if (kind === 'off') return location.reload();
    wrap.innerHTML = notice(WHY[kind] || WHY.down) +
      (kind === 'nosrv' ? '' :
        '<div class="rb-actions"><button class="btn btn-maroon" type="button" id="rbRetry">Try again</button></div>');
    const again = $('#rbRetry');
    if (again) again.addEventListener('click', () => location.reload());
  }

  const dayText = d => {
    const dt = new Date(d + 'T00:00:00');
    return isNaN(dt) ? d : dt.toLocaleDateString(undefined, {weekday: 'long', day: '2-digit', month: 'short', year: 'numeric'});
  };
  const addDays = (d, n) => { const t = new Date(d + 'T00:00:00'); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };

  /* ---------------- time helpers ---------------- */
  const mins = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const monthOf = d => d.slice(0, 7);
  const shiftMonth = (ym, n) => {
    let y = Number(ym.slice(0, 4)), m = Number(ym.slice(5, 7)) - 1 + n;
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    return y + '-' + String(m + 1).padStart(2, '0');
  };
  const MIN_SLOT = 30;                       // a gap shorter than this is not worth offering

  /* Free stretches of a day: the opening hours minus what is already confirmed. */
  function freeGaps(booked, dayStart, dayEnd){
    const taken = booked.filter(b => b.status === 'approved')
                        .map(b => [mins(b.start), mins(b.end)])
                        .sort((a, b) => a[0] - b[0]);
    const gaps = [];
    let at = mins(dayStart);
    const end = mins(dayEnd);
    for (const [s0, e0] of taken){
      if (s0 - at >= MIN_SLOT) gaps.push([at, s0]);
      at = Math.max(at, e0);
    }
    if (end - at >= MIN_SLOT) gaps.push([at, end]);
    return gaps;
  }

  /* ---------------- the page ---------------- */
  let SEL = {room: null, month: null, date: null, data: null};

  /* One question, one title field.

     "Purpose" and "Is this a seminar?" used to be two separate
     questions that meant the same thing, and the title of the talk was then
     asked a third time. Now the kind is chosen first and the single title
     field renames itself: an ordinary booking is asked for the purpose,
     a seminar is asked for the title of the talk. Whatever is typed there is
     what appears on the department calendar AND on the Seminars page.

     The speaker is asked only for the three kinds where it is not the person
     booking -- a scholar's own milestone fills it in on the server. */
  function wireSeminar(f){
    const sel = $('#rbSemType');
    if (!sel) return;
    const fields = $('#rbSemFields'), speaker = $('#rbSemSpeaker'), own = $('#rbSemOwn');
    const lbl = $('#rbTitleLbl'), note = $('#rbTitleNote'), title = $('#rbTitle');
    const sync = () => {
      const opt = sel.options[sel.selectedIndex];
      const chosen = !!sel.value;
      const asks = chosen && opt && opt.dataset.asks === '1';
      fields.hidden = !chosen;
      speaker.hidden = !asks;
      own.hidden = !(chosen && !asks);
      if (f.speaker) f.speaker.required = asks;

      lbl.innerHTML = (chosen ? 'Title of the talk' : 'Purpose') +
                      ' <b class="req">*</b>';
      title.placeholder = chosen
        ? 'Lattice-based signatures after NIST'
        : 'Group meeting, MA20101 extra class, viva';
      note.textContent = chosen
        ? 'Announced under this title on the Seminars page, and shown on the department calendar.'
        : 'This is what appears on the department calendar.';
    };
    sel.addEventListener('change', sync);
    sync();
  }

  function drawForm(){
    const rooms = CFG.rooms;
    SEL.room = SEL.room || rooms[0].id;
    SEL.date = SEL.date || CFG.today;
    SEL.month = monthOf(SEL.date);

    /* The office has switched the form off. The red notice goes at the top and
       the form itself is not drawn - but the room list and the calendar still
       are, because somebody who now has to walk to the office still wants to
       know which slots are free before they go. */
    const off = CFG.booking_on === false;

    wrap.innerHTML =
      (off ? notice('', CFG.booking_off_note) : '') +
      (off || CFG.register_ready ? '' :
        '<div class="rb-status is-warn">The department’s list of e-mail addresses has not been loaded yet, ' +
        'so the form cannot accept requests. Please contact the department office.</div>') +

      '<section class="rb-pick">' +
        '<h3>' + (off ? 'What is already booked' : '1 &nbsp;Choose a room and a time') + '</h3>' +
        '<div class="rb-roomrow">' +
          '<label><span class="lbl">Room</span><select id="rbRoom">' +
            rooms.map(r => '<option value="' + r.id + '"' + (r.id === SEL.room ? ' selected' : '') + '>' +
              esc(r.name) + (r.capacity ? ' — ' + r.capacity + ' seats' : '') + '</option>').join('') +
          '</select></label>' +
          '<p class="rb-roomnote" id="rbRoomNote"></p>' +
        '</div>' +
        '<div id="rbCal" class="rb-cal"><p class="hint">Loading the calendar…</p></div>' +
        '<div id="rbDay" class="rb-day"></div>' +
      '</section>' +

      (off ? '' :
      '<form class="pform rb-form" id="rbForm" novalidate>' +
        '<h3>2 &nbsp;Who is asking</h3>' +
        '<div class="rb-grid">' +
          '<label><span class="lbl">Your name <b class="req">*</b></span><input name="name" required maxlength="120" autocomplete="name"></label>' +
          '<label><span class="lbl">Official e-mail <b class="req">*</b></span>' +
            '<input type="email" name="email" required maxlength="160" autocomplete="email" placeholder="name@iitkgp.ac.in">' +
            '<span class="field-note">The address the department has on record for you.</span></label>' +
          '<label><span class="lbl">Roll number</span>' +
            '<input name="roll" maxlength="40"><span class="field-note">Students and research scholars.</span></label>' +
          '<label><span class="lbl">Phone <b class="req">*</b></span><input name="phone" required maxlength="40" inputmode="tel" autocomplete="tel"></label>' +
          '<label class="full"><span class="lbl">Supervisor, mentor or faculty advisor <b class="req">*</b></span>' +
            '<select name="advisor_id"><option value="">— choose a faculty member —</option>' +
              CFG.faculty.map(f => '<option value="' + esc(f.id) + '">' + esc(f.name) + '</option>').join('') +
            '</select>' +
            '<span class="field-note">Faculty members booking for themselves may choose their own name. ' +
            'This person is copied in on the e-mails.</span></label>' +
        '</div>' +

        '<h3>3 &nbsp;What it is for, and when</h3>' +
        '<div class="rb-grid">' +

          /* The kind of booking is asked FIRST, because it decides what the
             rest of this section asks for. It used to be a separate section 4,
             which meant somebody typed "Seminar: ..." here, chose the kind of
             seminar there, and then typed the title of the talk a third time.
             One question now, at the top, and the title field below renames
             itself to match the answer. */
          '<label class="full"><span class="lbl">What is this booking for? <b class="req">*</b></span>' +
            '<select name="sem_type" id="rbSemType">' +
              '<option value="">An ordinary room booking \u2014 a class, a meeting, an exam</option>' +
              (CFG.seminar_types || []).map(t => '<option value="' + esc(t.id) + '" data-asks="' +
                (t.asks_speaker ? '1' : '') + '">' + esc(t.label) + '</option>').join('') +
            '</select>' +
            '<span class="field-note" id="rbKindNote">Choosing a kind of seminar lets the office put the ' +
            'talk on the department\u2019s Seminars page without asking you for the details again.</span></label>' +

          '<label class="full"><span class="lbl" id="rbTitleLbl">Purpose <b class="req">*</b></span>' +
            '<input name="title" required maxlength="200" id="rbTitle" placeholder="Group meeting, MA20101 extra class, viva">' +
            '<span class="field-note" id="rbTitleNote">This is what appears on the department calendar.</span></label>' +

          '<div class="full rb-sem-fields" id="rbSemFields" hidden>' +
            '<div class="rb-grid rb-sem-speaker" id="rbSemSpeaker" hidden>' +
              '<label><span class="lbl">Speaker <b class="req">*</b></span>' +
                '<input name="speaker" maxlength="140"></label>' +
              '<label><span class="lbl">Affiliation</span>' +
                '<input name="speaker_affil" maxlength="200" placeholder="Institute or university"></label>' +
            '</div>' +
            '<p class="field-note rb-sem-own" id="rbSemOwn" hidden>You are the speaker, and your ' +
              'affiliation is this department \u2014 so neither is asked for.</p>' +
            '<label class="full"><span class="lbl">Abstract</span>' +
              '<textarea name="abstract" rows="5" maxlength="4000" placeholder="A paragraph or two. It is shown on the Seminars page."></textarea>' +
              '<span class="field-note">Optional, but a talk with an abstract is the one people come to.</span></label>' +
          '</div>' +

          '<label><span class="lbl">Date <b class="req">*</b></span><input type="date" name="date" required ' +
            'min="' + esc(CFG.today) + '" max="' + esc(addDays(CFG.today, CFG.max_days_ahead)) + '" value="' + esc(SEL.date) + '"></label>' +
          '<label><span class="lbl">From <b class="req">*</b></span><input type="time" name="start" required value="10:00"></label>' +
          '<label><span class="lbl">To <b class="req">*</b></span><input type="time" name="end" required value="11:00"></label>' +
          '<label><span class="lbl">People expected</span><input type="number" name="attendees" min="0" step="1"></label>' +
          '<label class="rb-spacer"><span class="lbl">&nbsp;</span><span class="field-note">Rooms can be booked between ' +
            esc(CFG.day_start) + ' and ' + esc(CFG.day_end) + '. Pick a free slot above and these fill in for you.</span></label>' +
          '<label class="full"><span class="lbl">Anything the office should know</span>' +
            '<textarea name="purpose" rows="3" maxlength="2000"></textarea></label>' +
          '<label class="full"><span class="lbl">What you need in the room</span>' +
            '<input name="needs" maxlength="400" placeholder="Projector, microphone, extra chairs"></label>' +
          '<label class="check"><input type="checkbox" name="outside"> An outside organisation or visitor group is involved</label>' +
        '</div>' +

        '<div class="rb-actions"><button class="btn btn-maroon" type="submit">Send me a code</button></div>' +
      '</form>');

    // null while the form is switched off, so everything that writes into a
    // field has to ask first
    const f = off ? null : $('#rbForm').elements;
    if (f) wireSeminar(f);

    $('#rbRoom').addEventListener('change', e => {
      SEL.room = Number(e.target.value); SEL.data = null; roomNote(); loadMonth();
    });
    if (f) f.date.addEventListener('change', () => {
      if (!f.date.value) return;
      SEL.date = f.date.value;
      if (monthOf(SEL.date) !== SEL.month){ SEL.month = monthOf(SEL.date); loadMonth(); }
      else { paintCal(); showDay(); }
    });

    function roomNote(){
      const r = rooms.find(x => x.id === SEL.room) || {};
      $('#rbRoomNote').innerHTML = [r.location ? esc(r.location) : '', r.facilities ? esc(r.facilities) : '',
        r.custodian ? 'Key: ' + esc(r.custodian) : '',
        r.needs_hod ? '<strong>Office, then the Head of the Department</strong>' : 'Confirmed by the department office'
      ].filter(Boolean).join(' · ');
    }
    roomNote();

    /* ----- the month grid ----- */
    async function loadMonth(){
      $('#rbCal').innerHTML = '<p class="hint">Loading the calendar…</p>';
      try {
        SEL.data = await api('GET', '/month?room=' + SEL.room + '&month=' + SEL.month);
        paintCal(); showDay();
      } catch (err){
        if (err.trouble) return trouble(err.trouble);
        $('#rbCal').innerHTML = '<p class="hint">' + esc(err.message) + '</p>';
      }
    }

    function dayState(date){
      const d = SEL.data;
      if (d.closed[date]) return ['closed', d.closed[date]];
      const list = d.days[date] || [];
      const gaps = freeGaps(list, d.day_start, d.day_end);
      if (!gaps.length) return ['full', 'Fully booked'];
      if (list.some(x => x.status === 'approved')) return ['part', 'Part free'];
      return ['free', 'Free'];
    }

    function paintCal(){
      const d = SEL.data;
      const y = Number(SEL.month.slice(0, 4)), m = Number(SEL.month.slice(5, 7)) - 1;
      const firstDow = new Date(y, m, 1).getDay();
      const total = new Date(y, m + 1, 0).getDate();
      const canPrev = SEL.month > monthOf(CFG.today);
      const canNext = SEL.month < monthOf(d.horizon);
      let cells = '';
      for (let i = 0; i < firstDow; i++) cells += '<span class="rb-pad"></span>';
      for (let n = 1; n <= total; n++){
        const date = SEL.month + '-' + String(n).padStart(2, '0');
        const [state, label] = dayState(date);
        const on = date === SEL.date;
        cells += '<button type="button" class="rb-dy is-' + state + (on ? ' is-sel' : '') + '"' +
          (state === 'closed' ? ' disabled' : '') + ' data-date="' + date + '" ' +
          'title="' + esc(label) + '" aria-label="' + esc(date + ' — ' + label) + '">' +
          '<span class="rb-dn">' + n + '</span><span class="rb-dm"></span></button>';
      }
      $('#rbCal').innerHTML =
        '<div class="rb-calhead">' +
          '<button type="button" class="rb-nav" id="rbPrev"' + (canPrev ? '' : ' disabled') + ' aria-label="Previous month">‹</button>' +
          '<strong>' + MONTHS[m] + ' ' + y + '</strong>' +
          '<button type="button" class="rb-nav" id="rbNext"' + (canNext ? '' : ' disabled') + ' aria-label="Next month">›</button>' +
        '</div>' +
        '<div class="rb-dow"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>' +
        '<div class="rb-grid-days">' + cells + '</div>' +
        '<div class="rb-legend"><span><i class="k-free"></i>Free</span><span><i class="k-part"></i>Partly booked</span>' +
          '<span><i class="k-full"></i>Fully booked</span><span><i class="k-closed"></i>Not available</span></div>';

      const prev = $('#rbPrev'), next = $('#rbNext');
      if (prev) prev.addEventListener('click', () => { SEL.month = shiftMonth(SEL.month, -1); loadMonth(); });
      if (next) next.addEventListener('click', () => { SEL.month = shiftMonth(SEL.month, 1); loadMonth(); });
      wrap.querySelectorAll('.rb-dy').forEach(b => b.addEventListener('click', () => {
        SEL.date = b.dataset.date;
        if (f) f.date.value = SEL.date;
        paintCal(); showDay();
      }));
    }

    /* ----- the chosen day ----- */
    function showDay(){
      const d = SEL.data;
      const box = $('#rbDay');
      if (!d || monthOf(SEL.date) !== SEL.month){ box.innerHTML = ''; return; }
      const closed = d.closed[SEL.date];
      if (closed){
        box.innerHTML = '<h4>' + esc(dayText(SEL.date)) + '</h4><p class="rb-warn">Not available (' + esc(closed) + ').</p>';
        return;
      }
      const list = d.days[SEL.date] || [];
      const booked = list.filter(x => x.status === 'approved');
      const waiting = list.filter(x => x.status !== 'approved');
      const gaps = freeGaps(list, d.day_start, d.day_end);
      box.innerHTML = '<h4>' + esc(dayText(SEL.date)) + '</h4>' +
        (booked.length
          ? '<p class="rb-sub">Already booked</p><ul class="rb-slots">' + booked.map(x =>
              '<li><strong>' + esc(x.start) + '–' + esc(x.end) + '</strong> ' + esc(x.title) +
              (x.by ? ' <small>' + esc(x.by) + '</small>' : '') + '</li>').join('') + '</ul>'
          : '<p class="hint">Nothing booked in this room on that day.</p>') +
        (gaps.length
          ? (off
              ? '<p class="rb-sub">Free at the moment</p><div class="rb-gaps">' +
                gaps.map(g => '<span class="rb-gap is-flat">' + hhmm(g[0]) + ' – ' + hhmm(g[1]) +
                  '</span>').join('') + '</div>' +
                '<p class="hint">Ask the department office to book one of these for you.</p>'
              : '<p class="rb-sub">Free — choose one to fill the form in</p><div class="rb-gaps">' +
                gaps.map(g => '<button type="button" class="rb-gap" data-s="' + hhmm(g[0]) + '" data-e="' + hhmm(g[1]) + '">' +
                  hhmm(g[0]) + ' – ' + hhmm(g[1]) + '</button>').join('') + '</div>')
          : '<p class="rb-warn">This room is fully booked that day.</p>') +
        (waiting.length ? '<p class="hint">Also asked for, not yet decided: ' +
            waiting.map(x => esc(x.start) + '–' + esc(x.end)).join(', ') + '</p>' : '');

      wrap.querySelectorAll('.rb-gap').forEach(b => b.addEventListener('click', () => {
        const s0 = mins(b.dataset.s), e0 = mins(b.dataset.e);
        f.date.value = SEL.date;
        f.start.value = b.dataset.s;
        f.end.value = hhmm(Math.min(s0 + 60, e0));        // an hour by default; change it if you like
        wrap.querySelectorAll('.rb-gap').forEach(x => x.classList.remove('is-on'));
        b.classList.add('is-on');
        f.name.focus({preventScroll: true});
        document.querySelector('#rbForm').scrollIntoView({behavior: 'smooth', block: 'start'});
      }));
    }

    loadMonth();

    if (off){
      // The "How it works" panel underneath describes filling the form in and
      // waiting for a code. None of that applies now, so it is replaced rather
      // than left to contradict the red notice above it.
      const help = document.getElementById('bkHelp');
      if (help) help.innerHTML =
        '<strong>Booking over the counter.</strong> While online booking is off, the department ' +
        'office takes requests directly. Take the room, the date and the time you want from the ' +
        'calendar above, along with the purpose and roughly how many people are coming. ' +
        'Seminar halls still need the approval of the Head of the Department, so allow for that.' +
        '<br><br>Bookings already confirmed are not affected, and the link in your confirmation ' +
        'e-mail still works if you need to give a room back.' +
        '<br><br>See <a href="contact.html">Contact Us</a> for the office telephone number and room.';
      return;
    }

    $('#rbForm').addEventListener('submit', async ev => {
      ev.preventDefault();
      const body = {name: f.name.value.trim(), email: f.email.value.trim(), roll: f.roll.value.trim(),
                    phone: f.phone.value.trim(), advisor_id: f.advisor_id.value,
                    room_id: SEL.room, date: f.date.value, start: f.start.value, end: f.end.value,
                    title: f.title.value.trim(), purpose: f.purpose.value.trim(), needs: f.needs.value.trim(),
                    attendees: Number(f.attendees.value || 0), outside: f.outside.checked};
      // the seminar half, only when a kind was chosen
      if (f.sem_type && f.sem_type.value){
        body.sem_type = f.sem_type.value;
        // the one title field is both the booking line and the talk title
        body.talk_title = body.title;
        body.abstract = f.abstract.value.trim();
        body.speaker = f.speaker.value.trim();
        body.speaker_affil = f.speaker_affil.value.trim();
        if (!body.talk_title){ say('Please give the title of the talk.', 'warn'); return; }
        if (!$('#rbSemSpeaker').hidden && !body.speaker){
          say('Please give the name of the speaker.', 'warn'); return;
        }
      }
      for (const [k, label] of [['name', 'your name'], ['email', 'your e-mail address'],
                                ['phone', 'a phone number'], ['date', 'a date'], ['title', f.sem_type && f.sem_type.value ? 'the title of the talk' : 'the purpose']]){
        if (!body[k]){ say('Please give ' + label + '.', 'warn'); return; }
      }
      const btn = ev.target.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Sending the code…';
      try {
        const r = await api('POST', '/start', body);
        LAST = body; TICKET = r.ticket;
        drawCode(r);
      } catch (err){
        if (err.trouble) return trouble(err.trouble);
        say(esc(err.message), 'warn');
        btn.disabled = false; btn.textContent = 'Send me a code';
      }
    });
  }

  /* ---------------- step two: the code ---------------- */
  function drawCode(r){
    say('');
    wrap.innerHTML =
      '<div class="rb-code"><h3>Check your e-mail</h3>' +
      '<p>We have sent a six-digit code to <strong>' + esc(r.sent_to) + '</strong>. ' +
      'Type it in below to send the request. The code is valid for ' + r.minutes + ' minutes.</p>' +
      (r.advisor ? '<p class="hint">' + esc(r.advisor) + ' will be copied in on the e-mails' +
        (r.advisor_notified ? '' : ', once the department has their address on file') + '.</p>' : '') +
      '<form class="pform" id="rbCode"><div class="rb-grid">' +
        '<label><span class="lbl">Six-digit code</span><input name="code" inputmode="numeric" autocomplete="one-time-code" ' +
          'maxlength="6" pattern="[0-9]{6}" required class="rb-otp" autofocus></label>' +
      '</div><div class="rb-actions"><button class="btn btn-maroon" type="submit">Send the request</button>' +
      '<button class="btn btn-outline" type="button" id="rbBack">Start again</button></div></form></div>';

    $('#rbBack').addEventListener('click', () => { TICKET = null; drawForm(); });
    $('#rbCode').addEventListener('submit', async ev => {
      ev.preventDefault();
      const code = ev.target.elements.code.value.trim();
      const btn = ev.target.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Sending…';
      try {
        const done = await api('POST', '/confirm', {ticket: TICKET, code: code});
        drawDone(done);
      } catch (err){
        if (err.trouble) return trouble(err.trouble);
        say(esc(err.message), 'warn');
        btn.disabled = false; btn.textContent = 'Send the request';
      }
    });
  }

  /* ---------------- step three: done ---------------- */
  function drawDone(d){
    say('');
    const who = d.approved ? '' : 'It is now with <strong>' + esc(d.waiting_with) + '</strong>.';
    wrap.innerHTML =
      '<div class="rb-done">' +
        '<h3>' + (d.approved ? 'Your room is booked' : 'Request sent') + '</h3>' +
        '<p class="rb-ref">Reference <strong>' + esc(d.ref) + '</strong></p>' +
        '<p>' + (d.approved
          ? 'The room is confirmed and a confirmation e-mail is on its way.'
          : 'A confirmation e-mail is on its way. ' + who +
            ' You will be e-mailed again in the same conversation once it has been decided.') + '</p>' +
        (d.advisor ? '<p class="hint">' + esc(d.advisor) + ' and the department office have been copied in.</p>' : '') +
        '<div class="rb-actions"><button class="btn btn-maroon" type="button" id="rbAgain">Book another room</button>' +
        '<a class="btn btn-outline" href="index.html">Back to the home page</a></div>' +
      '</div>';
    $('#rbAgain').addEventListener('click', () => { TICKET = null; drawForm(); });
  }

  /* ---------------- giving a room back ----------------
     Reached from the link in the confirmation e-mail. Opening the page changes
     nothing: the booking is only released when the button here is pressed,
     because mail scanners follow links in e-mails by themselves. */
  async function drawRelease(token){
    let info;
    try {
      info = await api('GET', '/release?t=' + encodeURIComponent(token));
    } catch (err){
      if (err.trouble) return trouble(err.trouble);
      wrap.innerHTML = '<div class="empty-state"><h3>That link is no longer valid</h3><p>' + esc(err.message) +
        '</p><p><a class="link-arrow" href="room-booking.html">Book a room</a></p></div>';
      return;
    }
    const when = esc(info.pretty) + ', ' + esc(info.start) + '–' + esc(info.end);
    if (!info.can_release){
      wrap.innerHTML = '<div class="rb-done"><h3>Nothing to give back</h3>' +
        '<p>Booking <strong>' + esc(info.ref) + '</strong> (' + esc(info.room) + ', ' + when +
        ') is no longer a confirmed future booking.</p>' +
        '<div class="rb-actions"><a class="btn btn-maroon" href="room-booking.html">Book a room</a></div></div>';
      return;
    }
    wrap.innerHTML =
      '<div class="rb-done"><h3>Give this room back?</h3>' +
      '<p>If you no longer need it, releasing the slot lets somebody else use it.</p>' +
      '<ul class="rb-slots"><li><strong>' + esc(info.room) + '</strong> — ' + when + '</li></ul>' +
      '<p>' + esc(info.title) + ' <small>(' + esc(info.ref) + ')</small></p>' +
      '<div class="rb-actions"><button class="btn btn-maroon" type="button" id="rbRel">Yes, give it back</button>' +
      '<a class="btn btn-outline" href="index.html">No, keep it</a></div></div>';
    $('#rbRel').addEventListener('click', async ev => {
      ev.target.disabled = true; ev.target.textContent = 'Releasing…';
      try {
        const r = await api('POST', '/release', {t: token});
        wrap.innerHTML = '<div class="rb-done"><h3>Room given back</h3>' +
          '<p><strong>' + esc(r.room) + '</strong>, ' + esc(r.pretty) + ', ' + esc(r.start) + '–' + esc(r.end) +
          ' is free again. The department office has been told.</p>' +
          '<div class="rb-actions"><a class="btn btn-maroon" href="room-booking.html">Book another room</a>' +
          '<a class="btn btn-outline" href="index.html">Back to the home page</a></div></div>';
      } catch (err){
        if (err.trouble) return trouble(err.trouble);
        say(esc(err.message), 'warn');
        ev.target.disabled = false; ev.target.textContent = 'Yes, give it back';
      }
    });
  }

  /* ---------------- start ---------------- */
  (async function(){
    const token = new URLSearchParams(location.search).get('release');
    if (token) return drawRelease(token);
    try {
      CFG = await api('GET', '/config');
      drawForm();
    } catch (err){
      if (err.trouble) return trouble(err.trouble);
      wrap.innerHTML = '<div class="empty-state"><h3>The booking form could not be loaded</h3><p>' +
        esc(err.message) + '</p></div>';
    }
  })();
})();
