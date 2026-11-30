/* =====================================================================
   Seminars & Talks
   =====================================================================
   Reads window.DEPT_NOTICES (notices-data.js) and draws the Seminars page.

   A seminar is an event notice carrying a "sem_type" -- which means it came
   from a room booking. Nothing on this page is typed twice: whoever books the
   hall chooses the kind of seminar and gives the title, speaker and abstract
   on the booking form, and the office publishes it with one tick.

   Two calendar routes, because the site has to work in two places:
     * Subscribe  -> /api/seminars.ics on the department server. Offered only
                     when that server answers, since the GitHub copy has none.
     * Download   -> built here in the browser from the same data, so it works
                     everywhere, with no server at all.
   ===================================================================== */
(function(){
  const ALL = Array.isArray(window.DEPT_NOTICES) ? window.DEPT_NOTICES : null;
  if (!ALL) return;

  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* The eleven kinds, in the order the department thinks of them. The first
     eight are a research scholar's milestones, the last three are talks.
     Kept in step with SEMINAR_TYPES in backend/bookings.py. */
  const TYPES = [
    ['self-study',   'Self Study'],
    ['registration', 'Registration'],
    ['enhancement',  'Enhancement'],
    ['presentation', 'Presentation'],
    ['extension-1',  'Extension I'],
    ['extension-2',  'Extension II'],
    ['extension-3',  'Extension III'],
    ['extension-4',  'Extension IV'],
    ['weekly',       'Weekly Departmental Talk'],
    ['special',      'Special Talk'],
    ['other',        'Other']
  ];
  const LABEL = Object.fromEntries(TYPES);
  const MILESTONE = new Set(TYPES.slice(0, 8).map(t => t[0]));

  const today = new Date().toISOString().slice(0, 10);
  const SEMINARS = ALL.filter(n => n.kind === 'event' && !n.draft && n.sem_type)
                      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const upcoming = SEMINARS.filter(n => (n.date || '9999') >= today)
                           .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const past = SEMINARS.filter(n => (n.date || '9999') < today);

  let FILTER = 'all';

  /* ---------- small helpers ---------- */
  const MONTH = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function dayBadge(iso){
    const p = String(iso || '').split('-');
    if (p.length !== 3) return '';
    return '<div class="sem-date"><span class="sem-dd">' + esc(p[2]) + '</span>' +
           '<span class="sem-mm">' + esc(MONTH[Number(p[1]) - 1] || '') + '</span>' +
           '<span class="sem-yy">' + esc(p[0]) + '</span></div>';
  }

  /* "16:00 to 17:00" is what older entries carry; newer ones have start/end. */
  function times(n){
    let a = (n.start || '').trim(), b = (n.end || '').trim();
    if (!(a && b)){
      const m = String(n.time || '').match(/(\d{1,2}:\d{2})\s*(?:to|-|\u2013|\u2014)\s*(\d{1,2}:\d{2})/);
      if (m){ a = m[1]; b = m[2]; }
    }
    return [a.length === 4 ? '0' + a : a, b.length === 4 ? '0' + b : b];
  }

  function card(n, isPast){
    const [a, b] = times(n);
    const who = [n.speaker, n.affiliation].filter(Boolean).map(esc).join(' &middot; ');
    const body = String(n.body || '').trim();
    return '<article class="sem-card' + (isPast ? ' is-past' : '') + '" data-type="' + esc(n.sem_type) + '">' +
      dayBadge(n.date) +
      '<div class="sem-body">' +
        '<span class="sem-tag' + (MILESTONE.has(n.sem_type) ? ' is-milestone' : '') + '">' +
          esc(LABEL[n.sem_type] || n.tag || 'Seminar') + '</span>' +
        '<h4 class="sem-title">' + esc(n.title) + '</h4>' +
        (who ? '<p class="sem-who">' + who + '</p>' : '') +
        '<p class="sem-meta">' +
          (a ? '<span>' + esc(a) + (b ? '&ndash;' + esc(b) : '') + '</span>' : '') +
          (n.venue ? '<span>' + esc(n.venue) + '</span>' : '') +
          (n.host ? '<span>Host: ' + esc(n.host) + '</span>' : '') +
        '</p>' +
        (body ? '<details class="sem-abstract"><summary>Abstract</summary><p>' +
                esc(body).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p></details>' : '') +
        (isPast ? '' : '<button type="button" class="sem-add" data-id="' + esc(n.id) + '">Add to calendar</button>') +
      '</div></article>';
  }

  /* ---------- how a calendar entry is titled ----------
     A scholar's milestone and a research talk want opposite things on the one
     line a calendar app shows. For a milestone it is WHICH milestone and
     WHOSE -- the thesis topic rarely survives a week view and does not tell
     two Registration Seminars apart. For a talk the title is the draw.
     Kept in step with event_summary() and event_description() in
     backend/server.py: change one and change the other. */
  const isMilestone = n => MILESTONE.has(n.sem_type);

  function summaryOf(n){
    // the notice's own tag is the full name ("Registration Seminar");
    // LABEL holds the short form used on the filter chips, which is too
    // terse for a calendar entry seen out of context
    const kind = (n.tag || LABEL[n.sem_type] || 'Seminar').trim();
    const who = (n.speaker || '').trim();
    const title = (n.title || '').trim();
    const parts = isMilestone(n) ? [kind, who] : [title, who];
    return parts.filter(Boolean).join(' \u2014 ') || title || kind;
  }

  function describe(n){
    const head = [];
    if (isMilestone(n) && (n.title || '').trim()) head.push('Talk: ' + n.title.trim());
    const who = [n.speaker, n.affiliation].filter(Boolean).join(' / ');
    if (who) head.push((isMilestone(n) ? 'Scholar: ' : 'Speaker: ') + who);
    if ((n.host || '').trim()) head.push((isMilestone(n) ? 'Supervisor: ' : 'Host: ') + n.host.trim());
    return [head.join('\n'), (n.body || '').trim()].filter(Boolean).join('\n\n');
  }

  /* ---------- the calendar file, built here ---------- */
  function fold(line){
    const out = [];
    let cur = line;
    while (cur.length > 73){ out.push(cur.slice(0, 73)); cur = ' ' + cur.slice(73); }
    out.push(cur);
    return out;
  }
  const ical = v => String(v == null ? '' : v)
    .replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

  /* Indian Standard Time is UTC+5:30 all year, so the shift is a constant and
     the result is written in UTC, which every calendar app reads the same way. */
  function stampUTC(day, clock){
    const p = String(day || '').split('-'), t = String(clock || '').split(':');
    if (p.length !== 3 || t.length !== 2) return '';
    const d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], +t[0], +t[1]));
    d.setUTCMinutes(d.getUTCMinutes() - 330);
    return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  function icsFor(list, name){
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0',
      'PRODID:-//IIT Kharagpur//Department of Mathematics//EN',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:' + ical(name), 'X-WR-TIMEZONE:Asia/Kolkata'];
    const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    list.forEach(n => {
      const [a, b] = times(n);
      const start = stampUTC(n.date, a);
      if (!start) return;
      lines.push('BEGIN:VEVENT',
        'UID:seminar-' + n.id + '@maths.iitkgp.ac.in',
        'DTSTAMP:' + now, 'DTSTART:' + start,
        'DTEND:' + (stampUTC(n.date, b) || start),
        'SUMMARY:' + ical(summaryOf(n)),
        'LOCATION:' + ical(n.venue),
        'CATEGORIES:' + ical(LABEL[n.sem_type] || 'Seminar'));
      const text = describe(n);
      if (text) lines.push('DESCRIPTION:' + ical(text));
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    const folded = [];
    lines.forEach(l => folded.push.apply(folded, fold(l)));
    return folded.join('\r\n') + '\r\n';
  }

  function download(list, name, file){
    const blob = new Blob([icsFor(list, name)], {type: 'text/calendar;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = file;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* ---------- drawing ---------- */
  function draw(){
    const keep = n => FILTER === 'all' || n.sem_type === FILTER;
    const up = upcoming.filter(keep), old = past.filter(keep);

    const upWrap = $('#semUpcoming'), upHead = $('#semUpcomingHead');
    upHead.hidden = !up.length;
    upWrap.innerHTML = up.length
      ? up.map(n => card(n, false)).join('')
      : (SEMINARS.length ? '<p class="sem-none">Nothing upcoming in this category.</p>' : '');

    const pastWrap = $('#semPast'), pastHead = $('#semPastHead');
    pastHead.hidden = !old.length;
    const byYear = {};
    old.forEach(n => { (byYear[(n.date || '').slice(0, 4) || '—'] ||= []).push(n); });
    pastWrap.innerHTML = Object.keys(byYear).sort().reverse().map(y =>
      '<details class="sem-year"' + (y === String(new Date().getFullYear()) ? ' open' : '') + '>' +
        '<summary>' + esc(y) + ' <span>' + byYear[y].length + '</span></summary>' +
        '<div class="sem-list">' + byYear[y].map(n => card(n, true)).join('') + '</div>' +
      '</details>').join('');

    $('#semEmpty').hidden = SEMINARS.length > 0;

    upWrap.querySelectorAll('.sem-add').forEach(btn => btn.addEventListener('click', () => {
      const n = SEMINARS.find(x => String(x.id) === btn.dataset.id);
      if (n) download([n], n.title || 'Seminar', 'seminar-' + n.id + '.ics');
    }));
  }

  /* ---------- filters ---------- */
  function filters(){
    const present = TYPES.filter(([id]) => SEMINARS.some(n => n.sem_type === id));
    if (present.length < 2) return;
    const bar = $('#semFilters');
    bar.hidden = false;
    bar.innerHTML = '<button type="button" class="sem-chip is-on" data-f="all">All ' +
      '<span>' + SEMINARS.length + '</span></button>' +
      present.map(([id, lab]) => '<button type="button" class="sem-chip" data-f="' + esc(id) + '">' +
        esc(lab) + ' <span>' + SEMINARS.filter(n => n.sem_type === id).length + '</span></button>').join('');
    bar.querySelectorAll('.sem-chip').forEach(b => b.addEventListener('click', () => {
      FILTER = b.dataset.f;
      bar.querySelectorAll('.sem-chip').forEach(x => x.classList.toggle('is-on', x === b));
      draw();
    }));
  }

  /* ---------- the two calendar buttons ---------- */
  function tools(){
    const dl = $('#semDownloadAll'), sub = $('#semSubscribe'), note = $('#semSubNote');
    if (upcoming.length){
      dl.hidden = false;
      note.hidden = false;
      dl.addEventListener('click', () =>
        download(upcoming, 'Mathematics Seminars \u2014 IIT Kharagpur', 'maths-seminars.ics'));
    }
    // The subscribe feed only exists on the department server. Ask it quietly;
    // if there is nothing there (the GitHub copy), the button simply stays away.
    fetch('api/seminars.ics', {method: 'HEAD'}).then(r => {
      if (!r.ok) return;
      sub.hidden = false;
      note.hidden = false;
      sub.addEventListener('click', () => {
        const url = new URL('api/seminars.ics', location.href).href;
        location.href = url.replace(/^https?:/, 'webcal:');
      });
    }).catch(() => {});
  }

  filters();
  tools();
  draw();
})();
