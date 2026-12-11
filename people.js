/* =====================================================================
   People directory + profile pages
   Reads window.DEPT_PEOPLE and window.DEPT_AREAS from people-data.js
   ===================================================================== */
(function(){
  const PEOPLE = (window.DEPT_PEOPLE || []).filter(p => p && p.id && p.name);
  const AREAS = window.DEPT_AREAS || {};

  /* ---------- helpers ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const byName = (a, b) => a.name.localeCompare(b.name);
  const findPerson = id => PEOPLE.find(p => p.id === id);
  const profileUrl = p => 'profile.html?id=' + encodeURIComponent(p.id);
  const initials = name => name.replace(/^(Prof\.|Dr\.)\s*/i, '').split(/\s+/).filter(Boolean)
                               .map(w => w[0]).filter(c => /[A-Za-z]/.test(c)).slice(0, 2).join('').toUpperCase();
  const photoSrc = p => p.photo ? p.photo : 'photos/' + p.id + '.jpg';

  const FACULTY_TITLES = {
    'professor': 'Professor',
    'associate-professor': 'Associate Professor',
    'assistant-professor': 'Assistant Professor'
  };
  const TYPE_LABELS = {
    faculty: 'Faculty', adjunct: 'Adjunct / INSPIRE Faculty', postdoc: 'Postdoctoral Fellow',
    project: 'Project Fellow', scholar: 'Ph.D. Scholar', staff: 'Staff'
  };

  function titleOf(p){
    if (p.type === 'faculty'){
      const t = FACULTY_TITLES[p.designation] || '';
      return t && p.grade ? t + ' ' + p.grade : t;
    }
    return p.designation || TYPE_LABELS[p.type] || '';
  }


  /* ---------------------------------------------------------------
     Missing images, without an inline onerror
     ---------------------------------------------------------------
     These used to carry onerror="..." in the markup. The site's
     Content-Security-Policy is script-src 'self' with no 'unsafe-inline',
     so the browser refused to run them and a person with no photo on file
     got a broken-image icon instead of their initials.

     One listener in the capture phase does the job for every image on the
     page, including ones added later: "error" does not bubble, but it can
     still be caught on the way down. --------------------------------- */
  document.addEventListener('error', function (ev){
    const img = ev.target;
    if (!img || img.tagName !== 'IMG') return;

    /* A profile logo in assets/icons/. The folder is written as .svg files,
       so try that first; a .png of the same name is accepted next, for a logo
       only published as an image. If neither is there, drop the <img> and let
       the original pictogram behind it show through -- a service whose logo
       has not been added still gets an icon, never a broken image. */
    if (img.classList.contains('plink-img')){
      if (/\.svg$/i.test(img.getAttribute('src') || '')){
        img.setAttribute('src', img.getAttribute('src').replace(/\.svg$/i, '.png'));
        return;
      }
      const pill = img.closest('.pill-icon');
      if (pill) pill.classList.add('icon-missing');
      img.remove();
      return;
    }

    const box = img.closest('[data-initials]');
    if (!box) return;
    box.classList.add('no-photo');
    img.remove();
  }, true);

  /* ---------------------------------------------------------------
     Wordmark logos get a wider pill
     ---------------------------------------------------------------
     Some services publish a square mark (Google Scholar, ORCID,
     ResearchGate) and others only a wordmark (Scopus, DBLP, MathSciNet),
     which would be squeezed to an unreadable smudge in a square slot.

     Rather than cropping anyone's logo -- several of these may not be
     altered under their owner's terms -- the pill measures the file once it
     has loaded and stretches to fit a wide one. Any logo added later is
     laid out correctly with nothing to configure.

     "load" does not bubble, so it is caught on the way down, as with the
     "error" listener above. --------------------------------------------- */
  document.addEventListener('load', function (ev){
    const img = ev.target;
    if (!img || img.tagName !== 'IMG') return;
    if (!img.classList.contains('plink-img')) return;
    if (!img.naturalHeight) return;
    if (img.naturalWidth / img.naturalHeight > 1.35){
      const pill = img.closest('.pill-icon');
      if (pill) pill.classList.add('pill-wide');
    }
  }, true);

  // photo with automatic fallback to initials when the image file is missing
  // (the fallback itself is the listener above)
  function photoHTML(p, cls){
    return '<div class="' + cls + '" data-initials="' + esc(initials(p.name)) + '">' +
             '<img src="' + esc(photoSrc(p)) + '" alt="' + esc(p.name) + '" loading="lazy" ' +
             '>' +
           '</div>';
  }

  function areaPills(p, limit){
    const ids = (p.areas || []).filter(id => AREAS[id]);
    const shown = limit ? ids.slice(0, limit) : ids;
    let h = shown.map(id => '<a class="pill" href="research.html#' + esc(id) + '">' + esc(AREAS[id]) + '</a>').join('');
    if (limit && ids.length > limit) h += '<span class="pill pill-more">+' + (ids.length - limit) + '</span>';
    return h;
  }

  /* ---------- people.html ---------- */
  function card(p){
    const t = titleOf(p);
    const sup = p.supervisor && findPerson(p.supervisor);
    let meta = '';
    if (p.head && p.status === 'current') meta += '<span class="person-role">Head of the Department</span>';
    if (t) meta += '<span class="person-title">' + esc(t) + '</span>';
    if (sup) meta += '<span class="person-meta">Supervisor: <a href="' + profileUrl(sup) + '">' + esc(sup.name) + '</a></span>';
    if (p.cosupervisor) meta += '<span class="person-meta">Co-supervisor: ' + esc(p.cosupervisor) + '</span>';
    if (p.topic && ['scholar', 'postdoc', 'project'].includes(p.type)) meta += '<span class="person-meta person-topic">' + esc(p.topic) + '</span>';
    if (p.status === 'alumni' && p.year) meta += '<span class="person-meta">Completed ' + esc(p.year) + '</span>';
    if (p.now) meta += '<span class="person-meta">Now: ' + esc(p.now) + '</span>';
    const pills = areaPills(p, 3);
    return '<article class="person-card" id="' + esc(p.id) + '">' +
             '<a class="person-photo-link" href="' + profileUrl(p) + '" tabindex="-1" aria-hidden="true">' + photoHTML(p, 'person-photo') + '</a>' +
             '<div class="person-info">' +
               '<h3><a href="' + profileUrl(p) + '">' + esc(p.name) + '</a></h3>' + meta +
               (pills ? '<div class="pill-row">' + pills + '</div>' : '') +
               '<a class="person-more" href="' + profileUrl(p) + '">View profile →</a>' +
             '</div>' +
           '</article>';
  }

  function group(title, list, note){
    if (!list.length) return '';
    return '<div class="people-group">' +
             (title ? '<h3 class="people-group-title">' + esc(title) + '<span>' + list.length + '</span></h3>' : '') +
             (note ? '<p class="people-group-note">' + esc(note) + '</p>' : '') +
             '<div class="person-grid">' + list.map(card).join('') + '</div>' +
           '</div>';
  }

  function renderDirectory(){
    const holders = document.querySelectorAll('[data-people]');
    if (!holders.length) return;

    holders.forEach(el => {
      const kind = el.dataset.people;
      let html = '';

      if (kind === 'faculty'){
        const cur = PEOPLE.filter(p => p.type === 'faculty' && p.status === 'current');
        const head = cur.filter(p => p.head);
        const rest = cur.filter(p => !p.head);
        html += group('Head of the Department', head);
        html += group('Professors', rest.filter(p => p.designation === 'professor').sort(byName));
        html += group('Associate Professors', rest.filter(p => p.designation === 'associate-professor').sort(byName));
        html += group('Assistant Professors', rest.filter(p => p.designation === 'assistant-professor').sort(byName));
        html += group('Faculty', rest.filter(p => !FACULTY_TITLES[p.designation]).sort(byName),
                      'Designation to be updated.');
      } else if (kind === 'former'){
        const list = PEOPLE.filter(p => ['faculty', 'adjunct', 'staff'].includes(p.type) && p.status === 'former').sort(byName);
        html += group('', list);
      } else if (kind === 'alumni'){
        const list = PEOPLE.filter(p => ['scholar', 'postdoc'].includes(p.type) && p.status === 'alumni')
          .sort((a, b) => (String(b.year || '')).localeCompare(String(a.year || '')) || byName(a, b));
        html += group('PhD alumni', list.filter(p => p.type === 'scholar'));
        html += group('PDF alumni', list.filter(p => p.type === 'postdoc'));
      } else {
        html += group('', PEOPLE.filter(p => p.type === kind && p.status === 'current').sort(byName));
      }

      el.innerHTML = html || '<div class="empty-state"><h3>List to be added</h3><p>' + esc(el.dataset.empty || '') + '</p></div>';
    });

    // People page: overview (intro, search, category cards) -> one section at a time
    const SECS = [['faculty', 'Faculty', 'Professors, associate and assistant professors of the Department.'],
                  ['adjunct-faculty', 'Adjunct & INSPIRE', 'Adjunct and DST-INSPIRE faculty.'],
                  ['postdoctoral-fellows', 'Postdoctoral Fellows', 'Postdoctoral researchers working with our faculty.'],
                  ['project-fellows', 'Project Fellows', 'Research fellows and associates on sponsored projects.'],
                  ['research-scholars', 'Research Scholars', 'Current Ph.D. scholars, listed with their supervisors.'],
                  ['staff', 'Staff', 'Administrative and technical staff of the Department.'],
                  ['former-faculty', 'Former Faculty', 'Faculty who have retired or moved on.'],
                  ['alumni', 'PhD & PDF Alumni', 'Ph.D. and postdoctoral alumni.']];
    const catOf = p => {
      if (p.status === 'former' && ['faculty', 'adjunct', 'staff'].includes(p.type)) return 'former-faculty';
      if (p.status === 'alumni' && ['scholar', 'postdoc'].includes(p.type)) return 'alumni';
      if (p.status !== 'current') return '';
      return {faculty: 'faculty', adjunct: 'adjunct-faculty', postdoc: 'postdoctoral-fellows', project: 'project-fellows', scholar: 'research-scholars', staff: 'staff'}[p.type] || '';
    };
    const counts = {};
    PEOPLE.forEach(p => { const c = catOf(p); if (c) counts[c] = (counts[c] || 0) + 1; });
    const label = id => (SECS.find(s => s[0] === id) || [])[1] || '';
    const secEls = SECS.map(s => document.getElementById(s[0])).filter(Boolean);
    const toTop = () => window.scrollTo({top: 0, behavior: 'smooth'});
    if (secEls.length){
      const bar = document.createElement('div');
      bar.className = 'content people-tabs-wrap';
      bar.innerHTML = '<div class="pill-row people-tabs" role="tablist" aria-label="People sections">' +
        '<a class="pill" href="#overview" data-sec="overview">‹ Overview</a>' +
        SECS.map(s => '<a class="pill" role="tab" href="#' + s[0] + '" data-sec="' + s[0] + '">' + esc(s[1]) + ' <span class="pill-count">' + (counts[s[0]] || 0) + '</span></a>').join('') + '</div>';
      const ov = document.createElement('section');
      ov.className = 'page-section people-overview'; ov.id = 'overview';
      ov.innerHTML = '<div class="content">' +
        '<p class="people-intro">Founded in 1951 by Prof. B. R. Seth, its first Head, the Department of Mathematics has grown with IIT Kharagpur, India’s first IIT. ' +
        'Our faculty, scholars and staff work across pure mathematics, applied mathematics, probability &amp; statistics and theoretical computer science.</p>' +
        '<form class="people-search" role="search" onsubmit="return false"><label for="peopleSearch">Find a person</label>' +
        '<input id="peopleSearch" type="search" placeholder="Search by name, supervisor or research area…" autocomplete="off"></form>' +
        '<div class="people-results" id="peopleResults" aria-live="polite" hidden></div>' +
        '<div class="people-cards" id="peopleCards">' +
        SECS.map(s => '<a class="info-card people-card" href="#' + s[0] + '"><span class="people-count">' + (counts[s[0]] || 0) + '</span><h3>' + esc(s[1]) + '</h3><p>' + esc(s[2]) + '</p><span class="card-link">View →</span></a>').join('') +
        '</div></div>';
      secEls[0].insertAdjacentElement('beforebegin', ov);
      ov.insertAdjacentElement('beforebegin', bar);

      const supName = p => { const s = p.supervisor && findPerson(p.supervisor); return s ? s.name : ''; };
      const hay = p => [p.name, p.designation, p.topic, supName(p), p.cosupervisor, p.roll, p.now, (p.areas || []).map(a => AREAS[a]).join(' ')].join(' ').toLowerCase();
      const box = ov.querySelector('#peopleSearch'), res = ov.querySelector('#peopleResults'), cards = ov.querySelector('#peopleCards');
      box.addEventListener('input', () => {
        const toks = box.value.toLowerCase().split(/\s+/).filter(Boolean);
        if (!toks.length){ res.hidden = true; cards.hidden = false; return; }
        const hits = PEOPLE.filter(p => catOf(p) && toks.every(t => hay(p).includes(t)))
          .sort((a, b) => SECS.findIndex(s => s[0] === catOf(a)) - SECS.findIndex(s => s[0] === catOf(b)) || String(a.name).localeCompare(String(b.name)));
        cards.hidden = true; res.hidden = false;
        res.innerHTML = hits.length
          ? '<p class="hint">' + hits.length + ' result' + (hits.length > 1 ? 's' : '') + (hits.length > 60 ? ' (showing the first 60)' : '') + '</p><ul class="people-hit-list">' +
            hits.slice(0, 60).map(p => '<li><a class="hit-name" href="' + profileUrl(p) + '">' + esc(p.name) + '</a><a class="hit-cat" href="#' + catOf(p) + '">' + esc(label(catOf(p))) + '</a>' +
              '<span class="hit-sub">' + esc(supName(p) ? 'Supervisor: ' + supName(p) : (p.topic || '')) + '</span></li>').join('') + '</ul>'
          : '<div class="empty-state"><h3>No match</h3><p>Try part of a name, a supervisor’s name or a research area.</p></div>';
      });

      const idOf = hash => {
        const id = decodeURIComponent(hash.replace(/^#/, ''));
        if (!id || id === 'overview') return 'overview';
        if (SECS.some(s => s[0] === id)) return id;
        const el = document.getElementById(id);                  // e.g. #ratna-dutta -> the section holding that card
        const sec = el && el.closest('section.page-section');
        return sec && SECS.some(s => s[0] === sec.id) ? sec.id : 'overview';
      };
      const show = hash => {
        const cur = idOf(hash), isOv = cur === 'overview';
        secEls.forEach(el => { el.hidden = el.id !== cur; });
        ov.hidden = !isOv; bar.hidden = isOv;
        bar.querySelectorAll('.pill').forEach(a => {
          const on = a.dataset.sec === cur;
          a.classList.toggle('is-current', on); a.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        return cur;
      };
      document.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]'); if (!a || !(bar.contains(a) || ov.contains(a))) return;
        const id = a.getAttribute('href').slice(1); if (id !== 'overview' && !SECS.some(s => s[0] === id)) return;
        e.preventDefault(); history.pushState(null, '', '#' + id); show('#' + id);
        toTop();
      });
      window.addEventListener('hashchange', () => { show(location.hash); toTop(); });
      window.addEventListener('popstate', () => show(location.hash));
      const first = show(location.hash);
      const t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t && t.id !== first && t.id !== 'overview') setTimeout(() => t.scrollIntoView({block: 'start'}), 50);
    } else if (location.hash){
      const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) setTimeout(() => t.scrollIntoView({block: 'start'}), 50);
    }
  }

  /* ---------- profile.html ---------- */

  // values can be plain strings or objects; these turn either into display text
  const str = v => v == null ? '' : String(v);
  const join = (...parts) => parts.filter(x => str(x).trim()).join(', ');
  const years = (a, b) => (a || b) ? esc(str(a)) + (b ? ' – ' + esc(str(b)) : (a ? ' – present' : '')) : '';
  const link = (url, text) => url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + text + '</a>' : text;
  const arr = v => Array.isArray(v) ? v.filter(x => x !== '' && x != null) : (v ? [v] : []);
  const TBA = '<p class="profile-empty">To be added.</p>';

  function block(title, inner, opts){
    opts = opts || {};
    if (!inner && opts.hideEmpty) return '';
    return '<div class="profile-block"' + (opts.id ? ' id="' + opts.id + '"' : '') + '>' +
             '<h3>' + esc(title) + (opts.count ? '<span class="block-count">' + opts.count + '</span>' : '') + '</h3>' +
             (inner || TBA) +
           '</div>';
  }
  function ul(items, fmt){
    items = arr(items);
    if (!items.length) return '';
    return '<ul class="profile-list">' + items.map(i => '<li>' + (typeof i === 'string' ? esc(i) : fmt(i)) + '</li>').join('') + '</ul>';
  }
  function paras(text){
    if (!text) return '';
    return '<div class="prose">' + String(text).split(/\n\s*\n/).map(t => '<p>' + esc(t) + '</p>').join('') + '</div>';
  }
  function table(rows, head){
    if (!rows.length) return '';
    return '<div class="table-wrap"><table class="profile-table"><thead><tr>' + head.map(h => '<th>' + esc(h) + '</th>').join('') +
           '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }

  const PUB_TYPES = {journal: 'Journal articles', conference: 'Conference papers', book: 'Books', chapter: 'Book chapters', preprint: 'Preprints', other: 'Other'};

  function pubHTML(x){
    if (typeof x === 'string') return esc(x);
    const title = x.url || x.doi ? link(x.url || ('https://doi.org/' + x.doi), esc(x.title)) : esc(x.title);
    const where = join(x.venue && '<em>' + esc(x.venue) + '</em>', x.volume && esc('Vol. ' + x.volume), x.pages && esc('pp. ' + x.pages));
    return '<span class="pub-authors">' + esc(x.authors) + '</span>' +
           (x.title ? (x.authors ? ', ' : '') + '<span class="pub-title">“' + title + '”</span>' : '') +
           (where ? ', ' + where : '') + (x.year ? ' (' + esc(x.year) + ')' : '') + '.' +
           (x.doi ? ' <a class="pub-doi" href="https://doi.org/' + esc(x.doi) + '" target="_blank" rel="noopener noreferrer">DOI</a>' : '');
  }

  function publicationsTab(p){
    const pubs = arr(p.publications).map(x => typeof x === 'string' ? {raw: x, type: 'other', year: (x.match(/(19|20)\d{2}/) || [''])[0]} : x);
    if (!pubs.length) return block('Publications', '') + scholarLinks(p);
    const typesPresent = Object.keys(PUB_TYPES).filter(t => pubs.some(x => (x.type || 'other') === t));
    const counts = typesPresent.map(t => '<button type="button" class="pub-filter" data-type="' + t + '">' + PUB_TYPES[t] +
                   ' <span>' + pubs.filter(x => (x.type || 'other') === t).length + '</span></button>').join('');
    const sorted = pubs.slice().sort((a, b) => str(b.year).localeCompare(str(a.year)));
    let lastYear = null, list = '';
    sorted.forEach(x => {
      const y = str(x.year) || 'Undated';
      if (y !== lastYear){ list += '<li class="pub-year" data-year>' + esc(y) + '</li>'; lastYear = y; }
      list += '<li class="pub-item" data-type="' + esc(x.type || 'other') + '">' + (x.raw ? esc(x.raw) : pubHTML(x)) + '</li>';
    });
    return '<div class="profile-block"><h3>Publications<span class="block-count">' + pubs.length + '</span></h3>' +
             '<div class="pub-tools"><button type="button" class="pub-filter is-on" data-type="all">All <span>' + pubs.length + '</span></button>' + counts +
             '<input type="search" class="pub-search" placeholder="Search title, author, journal…" aria-label="Search publications"></div>' +
             '<ol class="pub-list">' + list + '</ol>' +
           '</div>' + scholarLinks(p);
  }

  /* =====================================================================
     The profile link row  —  icons only, top right beside the name
     =====================================================================
     One row on every profile: faculty, scholars, postdocs, project staff.

     TO USE THE OFFICIAL LOGOS:  put the file in assets/icons/ and reload.
     That is the whole job -- site-config.js already points there. Name each
     file after the service:

         scholar.svg  orcid.svg  researchgate.svg  scopus.svg
         mathscinet.svg  dblp.svg  arxiv.svg  linkedin.svg

     assets/icons/README.md says where to download each one. Add them one at
     a time if you like: every pill below holds BOTH the official logo and
     the pictogram, and the pictogram is shown only when the .svg file is
     missing (see the "error" listener near the top of this file). So a
     service you have not got round to yet still shows an icon, never a
     broken image.

     The pictograms below are ORIGINAL drawings, not the services' brand
     marks -- this site cannot ship copies of trademarked logos, and loading
     them from somebody else's server would break whenever that server
     changed and would tell them who reads our pages.

     Every icon carries a title and an aria-label, so the name is read out by
     a screen reader and shown on hover. ------------------------------------ */
  const GLYPHS = {
    // a globe
    website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18"/>',
    // a mortar board
    scholar: '<path d="M12 4 2 9l10 5 10-5-10-5Z"/><path d="M6 11.5V16c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4.5"/>',
    // a ringed identifier badge
    orcid: '<circle cx="12" cy="12" r="9"/><path d="M12 8.2v.1M12 11v5.2"/>',
    // linked nodes
    researchgate: '<circle cx="7" cy="17" r="2.4"/><circle cx="17" cy="17" r="2.4"/><circle cx="12" cy="6.5" r="2.4"/><path d="M8.6 15.1 10.8 8.7M15.4 15.1 13.2 8.7M9.4 17h5.2"/>',
    // a magnifier over a page
    scopus: '<path d="M6 3h8l4 4v6"/><path d="M14 3v4h4"/><circle cx="13" cy="16" r="4"/><path d="m16 19 3 3"/>',
    // a sigma in a frame
    mathscinet: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M15 8H9l3.4 4L9 16h6"/>',
    // stacked records
    dblp: '<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6"/><path d="M5 11v5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-5"/>',
    // a preprint page
    arxiv: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15.5h6M9 19h3"/>',
    // a person on a card
    linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><circle cx="12" cy="10" r="2.3"/><path d="M8 17c0-2.2 1.8-3.4 4-3.4s4 1.2 4 3.4"/>',
    // a page with a download arrow
    cv: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M12 11v5.5m0 0 2-2m-2 2-2-2"/>'
  };

  const PROFILE_LINKS = [
    ['website',      'Personal website'],
    ['scholar',      'Google Scholar'],
    ['orcid',        'ORCID'],
    ['researchgate', 'ResearchGate'],
    ['scopus',       'Scopus'],
    ['mathscinet',   'MathSciNet'],
    ['dblp',         'DBLP'],
    ['arxiv',        'arXiv'],
    ['linkedin',     'LinkedIn'],
    ['cv',           'Curriculum vitae']
  ];

  /* The Research profiles row, where it has always been -- in the body, under
     the publications on a faculty page and under the details on a scholar's.
     The only change is inside the pill: the service's icon rather than its
     name. The name is still there for a screen reader and as the tooltip. */
  function scholarLinks(p){
    const L = p.links || {};
    const items = PROFILE_LINKS.filter(([k]) => k !== 'website' && k !== 'cv' && L[k]);
    if (!items.length) return '';
    const dir = (window.DEPT_SITE && window.DEPT_SITE.profile_icons) || '';
    return block('Research profiles',
      '<div class="pill-row pill-icons">' + items.map(([k, name]) =>
        '<a class="pill pill-icon' + (dir ? ' has-img' : '') + '" href="' + esc(L[k]) + '" ' +
        'target="_blank" rel="noopener noreferrer" ' +
        'title="' + esc(name) + '" aria-label="' + esc(name) + '">' +
          // the official logo, when the department has added the file
          (dir ? '<img class="plink-img" src="' + esc(dir + k + '.svg') + '" alt="" ' +
                 'width="22" height="22">' : '') +
          // the pictogram, shown only while that file is missing
          '<svg class="plink-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
            GLYPHS[k] + '</svg>' +
          '<span class="plink-name">' + esc(name) + '</span>' +
        '</a>').join('') + '</div>');
  }


  function renderProfile(){
    const head = document.getElementById('profileHead');
    const body = document.getElementById('profileBody');
    if (!head || !body) return;

    const id = new URLSearchParams(location.search).get('id');
    const p = id && findPerson(id);
    if (!p){
      head.innerHTML = '<div class="eyebrow">Department of Mathematics</div><h2>Profile not found.</h2><p>This profile may have moved. Please browse the people directory.</p>';
      body.innerHTML = '<a class="link-arrow" href="people.html">← Back to people directory</a>';
      return;
    }

    document.title = p.name + ' | Department of Mathematics | IIT Kharagpur';
    document.getElementById('profileCrumb').textContent = p.name;
    const isFaculty = ['faculty', 'adjunct'].includes(p.type);
    const t = titleOf(p);

    /* ----- administrative & technical staff: short static profile (no tabs) -----
       Staff pages stay minimal — designation and contact details only, like the
       scholar pages. They do NOT get the faculty tabs (publications, projects,
       students, teaching, activities). */
    if (p.type === 'staff'){
      const row = (k, v) => '<li><span>' + k + '</span>' + v + '</li>';
      const r = [];
      r.push(row('Designation', p.designation ? esc(p.designation) : '—'));
      r.push(row('Official email', p.email ? '<a href="mailto:' + esc(p.email) + '">' + esc(p.email) + '</a>' : '—'));
      r.push(row('Phone', p.phone ? '<a href="tel:' + esc(String(p.phone).replace(/[^+\d]/g, '')) + '">' + esc(p.phone) + '</a>' : '—'));
      r.push(row('Office', p.office ? esc(p.office) : 'Department of Mathematics, IIT Kharagpur'));
      if (p.responsibilities && p.responsibilities.length)
        r.push(row('Responsibilities', arr(p.responsibilities).map(esc).join(' · ')));
      head.innerHTML =
        '<div class="profile-head-grid">' + photoHTML(p, 'profile-photo') +
          '<div><div class="eyebrow">' + (p.status === 'former' ? 'Former Staff' : 'Administrative &amp; Technical Staff') + '</div>' +
          '<h2>' + esc(p.name) + '</h2>' +
          '<p class="profile-title">' + esc(p.designation || 'Staff') + ', Department of Mathematics</p></div></div>';
      body.innerHTML =
        '<div class="profile-layout"><div class="profile-main"><div class="surface">' +
          '<h3>Contact details</h3><ul class="profile-contact staff-simple">' + r.join('') + '</ul></div>' +
          '<p class="profile-back"><a class="link-arrow" href="people.html#' + esc(p.id) + '">← Back to people directory</a></p></div></div>';
      return;
    }

    /* ----- research scholars: short profile (supervisor, email, area, roll no., office) ----- */
    if (p.type === 'scholar' || p.type === 'project'){
      const pf = p.type === 'project';
      const sv = p.supervisor && findPerson(p.supervisor);
      const row = (k, v) => '<li><span>' + k + '</span>' + v + '</li>';
      const area = areaPills(p) || (p.topic ? esc(p.topic) : '');
      const r = [];
      r.push(row(pf ? 'Principal investigator' : 'Supervisor', sv ? '<a href="' + profileUrl(sv) + '">' + esc(sv.name) + '</a>' : '—'));
      if (p.cosupervisor) r.push(row('Co-supervisor', esc(p.cosupervisor)));
      r.push(row('Official email', p.email ? '<a href="mailto:' + esc(p.email) + '">' + esc(p.email) + '</a>' : '—'));
      r.push(row(pf ? 'Project' : 'Research area', p.topic ? esc(p.topic) : (area || '—')));
      if (!pf || p.roll) r.push(row('Roll no.', p.roll ? esc(p.roll) : '—'));
      r.push(row('Office address', p.office ? esc(p.office) : '—'));
      if (p.website) r.push(row('Website', link(p.website, 'Personal page ↗')));
      if (p.cv) r.push(row('CV', link(p.cv, 'Download ↗')));
      head.innerHTML =
        '<div class="profile-head-grid">' + photoHTML(p, 'profile-photo') +
          '<div><div class="eyebrow">' + (pf ? 'Project Fellow' : 'Research Scholar') + '</div><h2>' + esc(p.name) + '</h2>' +
          '<p class="profile-title">' + (pf ? esc(p.designation || 'Project Fellow') : 'Ph.D. Scholar') + ', Department of Mathematics</p></div></div>';
      body.innerHTML =
        '<div class="profile-layout"><div class="profile-main"><div class="surface">' +
          '<h3>' + (pf ? 'Fellow details' : 'Scholar details') + '</h3><ul class="profile-contact scholar-simple">' + r.join('') + '</ul>' +
          scholarLinks(p) + '</div>' +
          '<p class="profile-back"><a class="link-arrow" href="people.html#' + esc(p.id) + '">← Back to people directory</a></p></div></div>';
      return;
    }

    /* ----- header ----- */
    let badge = '';
    if (p.status === 'former') badge = '<span class="profile-badge">Former faculty</span>';
    if (p.status === 'alumni') badge = '<span class="profile-badge">Alumni' + (p.year ? ' · ' + esc(p.year) : '') + '</span>';
    const resp = arr(p.responsibilities);
    const quick = [];
    if (p.email) quick.push('<a href="mailto:' + esc(p.email) + '">✉ ' + esc(p.email) + '</a>');
    if (p.phone) quick.push('<span>☎ ' + esc(p.phone) + '</span>');
    if (p.office) quick.push('<span>⌂ ' + esc(p.office) + '</span>');

    head.innerHTML =
      '<div class="profile-head-grid">' +
        photoHTML(p, 'profile-photo') +
        '<div>' +
          '<div class="eyebrow">' + esc(TYPE_LABELS[p.type] || 'People') + '</div>' +
          '<h2>' + esc(p.name) + '</h2>' +
          (p.head && p.status === 'current' ? '<p class="profile-role">Head of the Department</p>' : '') +
          (t ? '<p class="profile-title">' + esc(t) + ', Department of Mathematics</p>' : '') +
          (resp.length ? '<p class="profile-resp">' + resp.map(esc).join(' · ') + '</p>' : '') +
          badge +
          (p.now ? '<p class="profile-now">Now: ' + esc(p.now) + '</p>' : '') +
          (quick.length ? '<div class="profile-quick">' + quick.join('') + '</div>' : '') +
        '</div>' +
      '</div>';

    /* ----- side card ----- */
    const rows = [];
    if (p.email) rows.push('<li><span>Email</span><a href="mailto:' + esc(p.email) + '">' + esc(p.email) + '</a></li>');
    if (p.phone) rows.push('<li><span>Phone</span>' + esc(p.phone) + '</li>');
    if (p.office) rows.push('<li><span>Office</span>' + esc(p.office) + '</li>');
    if (p.office_hours) rows.push('<li><span>Office hours</span>' + esc(p.office_hours) + '</li>');
    if (p.website) rows.push('<li><span>Website</span>' + link(p.website, 'Personal page ↗') + '</li>');
    if (p.profile) rows.push('<li><span>Institute</span>' + link(p.profile, 'IIT KGP profile ↗') + '</li>');
    const sup = p.supervisor && findPerson(p.supervisor);
    if (sup) rows.push('<li><span>' + (p.type === 'postdoc' ? 'Mentor' : p.type === 'project' ? 'Principal investigator' : 'Supervisor') + '</span><a href="' + profileUrl(sup) + '">' + esc(sup.name) + '</a></li>');
    if (p.cosupervisor) rows.push('<li><span>Co-supervisor</span>' + esc(p.cosupervisor) + '</li>');
    if (p.topic && !(p.areas || []).length) rows.push('<li><span>Research topic</span>' + esc(p.topic) + '</li>');
    if (p.year && p.status === 'current') rows.push('<li><span>Joined</span>' + esc(p.year) + '</li>');
    const side =
      '<aside class="profile-side">' +
        '<div class="surface"><h3>Contact &amp; links</h3>' +
          (rows.length ? '<ul class="profile-contact">' + rows.join('') + '</ul>' : '<p class="muted">Contact details to be added.</p>') +
          (p.cv ? '<a class="btn btn-maroon cv-btn" href="' + esc(p.cv) + '" target="_blank" rel="noopener noreferrer">⬇ Download CV</a>' : '') +
        '</div>' +
        (areaPills(p) ? '<div class="surface"><h3>Research areas</h3><div class="pill-row">' + areaPills(p) + '</div></div>' : '') +
      '</aside>';

    /* ----- tab contents ----- */
    const edu = ul(p.education, x => '<strong>' + esc(x.degree) + '</strong>' + (x.subject ? ' in ' + esc(x.subject) : '') +
                     (x.institution ? ', ' + esc(x.institution) : '') + (x.year ? ' (' + esc(x.year) + ')' : '') +
                     (x.thesis ? '<span class="sub">Thesis: ' + esc(x.thesis) + '</span>' : ''));
    const exp = ul(p.experience, x => '<strong>' + esc(x.position) + '</strong>' + (x.organisation ? ', ' + esc(x.organisation) : '') +
                     (x.from || x.to ? ' <span class="muted">(' + years(x.from, x.to) + ')</span>' : ''));
    const awards = ul(p.awards, x => '<strong>' + esc(x.title) + '</strong>' + (x.body ? ', ' + esc(x.body) : '') + (x.year ? ' (' + esc(x.year) + ')' : ''));
    const memberships = ul(p.memberships, x => esc(x.name || x.title) + (x.role ? ' – ' + esc(x.role) : ''));

    const projRows = arr(p.projects).map(x => typeof x === 'string' ? [esc(x), '', '', '', ''] :
      ['<strong>' + esc(x.title) + '</strong>', esc(x.agency), esc(x.role), years(x.from, x.to), esc(x.amount || '')]);
    const ongoing = arr(p.projects).filter(x => typeof x !== 'string' && x.status !== 'completed');
    const completed = arr(p.projects).filter(x => typeof x !== 'string' && x.status === 'completed');
    const projTable = list => table(list.map(x => ['<strong>' + esc(x.title) + '</strong>', esc(x.agency), esc(x.role), years(x.from, x.to), esc(x.amount || '')]),
                                    ['Project', 'Funding agency', 'Role', 'Duration', 'Amount']);
    const patents = ul(p.patents, x => '<strong>' + esc(x.title) + '</strong>' + (x.number ? ', ' + esc(x.number) : '') + (x.status ? ' – ' + esc(x.status) : '') + (x.year ? ' (' + esc(x.year) + ')' : ''));
    const consultancy = ul(p.consultancy, x => '<strong>' + esc(x.title) + '</strong>' + (x.client ? ', ' + esc(x.client) : '') + (x.from || x.to ? ' (' + years(x.from, x.to) + ')' : ''));

    // seniority: earlier joining year first (year field, else the first 2 digits of the roll no.), then listing order
    const joinYear = x => { const y = parseInt(x.joined || x.year, 10); if (y > 1900) return y; const m = /^(\d{2})/.exec(x.roll || ''); return m ? 2000 + parseInt(m[1], 10) : 9999; };
    // students: people in the data file who list this person as supervisor + any extra entries
    const supervised = PEOPLE.map((x, i) => [x, i]).filter(a => a[0].supervisor === p.id)
      .sort((a, b) => (joinYear(a[0]) - joinYear(b[0])) || (a[1] - b[1])).map(a => a[0]);
    const extra = arr(p.students);
    const studentRows = (status, level) => {
      const fromData = supervised.filter(x => (status === 'current' ? x.status === 'current' : x.status === 'alumni') &&
                                              (level === 'postdoc' ? x.type === 'postdoc' : x.type === 'scholar'))
        .map(x => ['<a href="' + profileUrl(x) + '">' + esc(x.name) + '</a>', esc((x.areas || []).map(a => AREAS[a]).filter(Boolean).join(', ') || x.topic || ''), esc((x.status === 'current' ? (x.joined || x.year) : x.year) || ''), esc(x.now || '')]);
      const fromExtra = extra.filter(x => (x.status || 'current') === status && (x.level || 'PhD').toLowerCase() === (level === 'postdoc' ? 'postdoc' : 'phd'))
        .map(x => [esc(x.name), esc(x.topic || ''), esc(x.year || ''), esc(x.now || '')]);
      return fromData.concat(fromExtra);
    };
    const numbered = rows => rows.map((r, i) => [String(i + 1)].concat(r));
    const masters = extra.filter(x => !['phd', 'postdoc'].includes((x.level || 'PhD').toLowerCase()))
      .map(x => [esc(x.name), esc(x.level), esc(x.topic || ''), esc(x.year || '')]);
    const sCurPhd = studentRows('current', 'phd'), sOldPhd = studentRows('graduated', 'phd').concat(studentRows('alumni', 'phd'));
    const sPd = studentRows('current', 'postdoc').concat(studentRows('graduated', 'postdoc'), studentRows('alumni', 'postdoc'));

    const teachRows = arr(p.teaching).map(x => typeof x === 'string' ? [esc(x), '', '', ''] :
      ['<strong>' + esc(x.code || '') + '</strong>', esc(x.title), esc(x.level || ''), esc(x.semester || '')]);

    const talks = ul(p.talks, x => '<strong>' + esc(x.title) + '</strong>' + (x.event ? ', ' + esc(x.event) : '') + (x.place ? ', ' + esc(x.place) : '') + (x.date ? ' (' + esc(x.date) + ')' : ''));
    const editorial = ul(p.editorial, x => esc(x.role) + (x.journal ? ', <em>' + esc(x.journal) + '</em>' : '') + (x.from || x.to ? ' (' + years(x.from, x.to) + ')' : ''));
    const organised = ul(p.events, x => '<strong>' + esc(x.title) + '</strong>' + (x.role ? ' – ' + esc(x.role) : '') + (x.date ? ' (' + esc(x.date) + ')' : ''));
    const visits = ul(p.visits, x => esc(x.institution) + (x.place ? ', ' + esc(x.place) : '') + (x.date ? ' (' + esc(x.date) + ')' : ''));
    const admin = ul(p.admin, x => esc(x.role) + (x.from || x.to ? ' <span class="muted">(' + years(x.from, x.to) + ')</span>' : ''));
    const collab = ul(p.collaborators, x => esc(x.name) + (x.institution ? ', ' + esc(x.institution) : ''));

    const isStudent = ['scholar', 'postdoc'].includes(p.type);
    const tabs = [
      {id: 'overview', label: 'Overview', html:
        block('About', paras(p.bio)) +
        block('Research interests', paras(p.interests)) +
        block('Education', edu) +
        block('Professional experience', exp, {hideEmpty: isStudent}) +
        block('Awards & honours', awards) +
        block('Professional memberships', memberships, {hideEmpty: isStudent})},
      {id: 'publications', label: 'Publications', html: publicationsTab(p)},
      {id: 'projects', label: 'Research & Projects', html:
        block('Ongoing sponsored projects', projTable(ongoing)) +
        block('Completed sponsored projects', projTable(completed), {hideEmpty: !completed.length && !ongoing.length ? false : false}) +
        block('Consultancy', consultancy, {hideEmpty: isStudent}) +
        block('Patents', patents, {hideEmpty: true}) +
        block('Collaborators', collab, {hideEmpty: true})},
      {id: 'students', label: 'Students', hide: !isFaculty, html:
        block('Current Ph.D. scholars', table(numbered(sCurPhd), ['#', 'Name', 'Research area', 'Joined', '']), {count: sCurPhd.length || ''}) +
        block('Ph.D. graduated', table(sOldPhd, ['Name', 'Thesis / area', 'Year', 'Current position']), {count: sOldPhd.length || ''}) +
        block('Postdoctoral fellows', table(sPd, ['Name', 'Research area', 'Year', 'Current position']), {count: sPd.length || ''}) +
        block('Master’s & BS-MS projects', table(masters, ['Name', 'Programme', 'Project', 'Year']), {count: masters.length || ''})},
      {id: 'teaching', label: 'Teaching', hide: !isFaculty, html:
        block('Courses taught', table(teachRows, ['Code', 'Course', 'Level', 'Semester'])) +
        block('Teaching material & notes', ul(p.materials, x => link(x.url, esc(x.title))), {hideEmpty: true})},
      {id: 'activities', label: 'Activities', html:
        block('Administrative responsibilities', admin || ul(resp, x => esc(x))) +
        block('Invited talks', talks) +
        block('Editorial & review work', editorial) +
        block('Conferences & workshops organised', organised) +
        block('Academic visits', visits, {hideEmpty: true})}
    ].filter(tb => !tb.hide);

    body.innerHTML =
      '<div class="profile-tabs" role="tablist" aria-label="Profile sections">' +
        tabs.map(tb => '<a class="profile-tab" role="tab" href="#' + tb.id + '" data-tab="' + tb.id + '" aria-controls="tab-' + tb.id + '">' + esc(tb.label) + '</a>').join('') +
      '</div>' +
      '<div class="profile-layout">' +
        '<div class="profile-main">' +
          tabs.map(tb => '<section class="profile-panel" role="tabpanel" id="tab-' + tb.id + '" data-panel="' + tb.id + '">' + tb.html + '</section>').join('') +
          '<p class="profile-back"><a class="link-arrow" href="people.html#' + esc(p.id) + '">← Back to people directory</a>' +
          (p.updated ? '<span class="muted">Last updated: ' + esc(p.updated) + '</span>' : '') + '</p>' +
        '</div>' + side +
      '</div>';

    /* ----- tab switching (remembers the tab in the address, e.g. #publications) ----- */
    const showTab = name => {
      if (!tabs.some(tb => tb.id === name)) name = tabs[0].id;
      body.querySelectorAll('.profile-tab').forEach(a => {
        const on = a.dataset.tab === name;
        a.classList.toggle('is-active', on); a.setAttribute('aria-selected', String(on));
      });
      body.querySelectorAll('.profile-panel').forEach(s => { s.hidden = s.dataset.panel !== name; });
    };
    body.querySelectorAll('.profile-tab').forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); history.replaceState(null, '', location.search + '#' + a.dataset.tab); showTab(a.dataset.tab);
    }));
    showTab(location.hash.slice(1));

    /* ----- publication filter + search ----- */
    const tools = body.querySelector('.pub-tools');
    if (tools){
      let type = 'all';
      const search = tools.querySelector('.pub-search');
      const apply = () => {
        const q = search.value.trim().toLowerCase();
        const items = [...body.querySelectorAll('.pub-list li')];
        let headerEl = null, visibleInYear = 0;
        const closeYear = () => { if (headerEl) headerEl.hidden = visibleInYear === 0; };
        items.forEach(li => {
          if (li.hasAttribute('data-year')){ closeYear(); headerEl = li; visibleInYear = 0; return; }
          const ok = (type === 'all' || li.dataset.type === type) && (!q || li.textContent.toLowerCase().includes(q));
          li.hidden = !ok; if (ok) visibleInYear++;
        });
        closeYear();
      };
      tools.querySelectorAll('.pub-filter').forEach(b => b.addEventListener('click', () => {
        type = b.dataset.type;
        tools.querySelectorAll('.pub-filter').forEach(x => x.classList.toggle('is-on', x === b));
        apply();
      }));
      search.addEventListener('input', apply);
    }
  }

  renderDirectory();
  renderProfile();
})();
