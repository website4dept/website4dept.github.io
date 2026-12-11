# Change log

Newest first. Each entry says what was asked for, which files changed, and why.

---

## 11 December 2026 (latest) — New research area, and outside links removed

### 1. Matrix Theory & Linear Algebra is now a research area

Swanand Khare's specialism had no home in the 14 areas. *Combinatorics &
Number Theory* was wrong (its matrix subarea is **combinatorial** matrix
theory — graphs — and he does not work in number theory), and *Algebra* here
means commutative, homological, Lie and algebraic geometry.

So a 15th area was added rather than forcing him into the wrong box:

| File | Change |
|------|--------|
| `research.html` | New subarea panel **Matrix Theory & Linear Algebra** under *Applied Mathematics*, with the topic *Applied & Computational Linear Algebra* |
| `people-data.js` | `"linear-algebra": "Matrix Theory & Linear Algebra"` added to `DEPT_AREAS`; Khare tagged `linear-algebra` + `data-analysis` |
| `main.js` | Site-search entry for the new area |

**To add another area later, three files must change together:** the panel in
`research.html`, the `DEPT_AREAS` entry in `people-data.js`, and the search
line in `main.js`. Miss the `DEPT_AREAS` entry and the pill silently vanishes
— `people.js` drops any area id the list does not know.

### 2. Bug: a new area would never have reached the live portal

`init_db()` wrote the area list to the database **only when the people table
was empty** — that is, only on the very first start. On the CIC server, where
the database already exists, editing `people-data.js` would have left the
portal serving the old list, and every pill using the new area would have
disappeared without an error.

`backend/server.py` now re-reads the area list on every start and updates it
if it differs. The list belongs to the site files — nothing in the portal
edits it — so the file is the right source of truth. Verified by removing the
area from a live database and restarting: it came back.

### 3. Institute profile links removed from all 40 faculty

At the department's request. Personal pages will be supplied instead; the
"Website — Personal page" row is already there waiting for them.

* `people-data.js` — `profile` blanked on all 40
* `JSON-files/1-faculty/faculty-current.json` — blanked there too, **otherwise
  the next import would have put all 40 straight back**
* `JSON-files/1-faculty/_institute-profile-links-removed.json` — the 40 URLs
  kept here so they are not lost. To restore one, paste it back into that
  person's `profile` field from the portal (admin only).

The field and its rendering are untouched, so nothing needs rebuilding if the
department changes its mind.

### 4. The research scholars' website link removed

`people.html` carried a sentence pointing at an outside scholars' site on
Google Sites. Removed; the paragraph now ends after the list of areas.

Checked afterwards: the only external links left hard-coded in the pages are
the institute homepage, institute admissions, CDC, Google Fonts and the map
directions on the contact page.

**Scholars' own personal pages are untouched** — all 27 are genuine personal
sites from the team's collected file (plus Amrita Paul's and Sanajit Patra's,
added on request). No scholar or postdoc ever carried an institute link.

---

## 11 December 2026 (earlier) — Research areas for four faculty

Five faculty had no research area, so they appeared under no heading on the
Research page and were skipped by the People directory's area filter. Their
areas were looked up from their institute profiles, personal pages and
publication records, and four have been filled in.

| Faculty | Area(s) set | Taken from |
|---|---|---|
| Aniket Biswas | Statistical Inference · Reliability & Survival Analysis | His institute page: multiple hypothesis testing and false discovery rate, plus reliability analysis |
| Arindam Banerjee | Algebra · Combinatorics & Number Theory | His institute page: commutative and homological algebra, algebraic geometry, combinatorial commutative algebra, random graphs |
| Firoj Sk | Differential & Integral Equations · Analysis | His own publications page and Google Scholar: analysis of PDEs, nonlocal PDEs, eigenvalue problems, functional inequalities in fractional Sobolev spaces |
| Swanand Ravindra Khare | Data Analysis | His institute page: computational methods in statistics |

**Pawan Kumar is deliberately left with no research area**, as instructed by
the department. Please do not "fix" this in a later pass.

### Open: the site has no area for linear algebra

Swanand Khare's stated specialisms are applied and computational linear
algebra, computational methods in statistics, and predictive maintenance.
Only the second has a home in the site's 14 areas, so that is all he carries.

He was briefly filed under *Combinatorics & Number Theory*, because that
area's subareas include *combinatorial matrix theory*. The department
corrected this: that subarea is graph-theoretic matrix theory, not numerical
linear algebra, and he does not work in number theory. *Algebra* does not fit
either — its subareas are commutative, homological, Lie and associative
algebra, algebraic K-theory and algebraic geometry.

So **numerical and applied linear algebra is missing from the research
structure altogether**. If the department wants it represented, the fix is a
new subarea on the Research page rather than a tag on one person — say under
*Applied Mathematics*. Until then his linear-algebra work is not listed
anywhere.

His predictive-maintenance work would also fit *Reliability & Survival
Analysis* (subareas: reliability theory, life testing). Not added — awaiting
the department's word.

Faculty with at least one area: **40 of 41**.

The five members of staff also have no research area. That is correct — they
are administrative and technical staff, not researchers.

Changed: `people-data.js`.

---

## 11 December 2026 (earlier) — Six official logos installed

The department supplied the real logo files, so the pictograms are now used
only for the two services still missing.

### Installed in `assets/icons/`

`scholar.svg` · `orcid.svg` · `researchgate.svg` · `scopus.svg` ·
`dblp.png` · `mathscinet.png`

Still to come: `arxiv.svg` and `linkedin.svg`. Those two keep their pictogram
until the files arrive — nothing is broken in the meantime.

### Wide logos no longer have to be cropped

Google Scholar, ORCID and ResearchGate publish a square mark; Scopus, DBLP
and MathSciNet publish only a wide wordmark, which a square 46 px box would
have squeezed into a smudge.

`people.js` now measures each logo once it has loaded and, if it is more than
1.35 times as wide as it is tall, adds `.pill-wide`; `style.css` lets that box
stretch and gives the taller wordmarks a little more height. So no logo is
cropped or distorted — which also keeps the department on the right side of
terms such as ORCID's, which forbid altering the mark.

Any logo added later is laid out correctly with nothing to configure.

### `.png` logos are accepted too

DBLP and MathSciNet were only available as images. `people.js` now asks for
`<name>.svg` first and `<name>.png` second before falling back to the
pictogram, so either format works. SVG is still preferred — a PNG is slightly
soft on a high-resolution screen.

### Also in this release

* **Sanajit Patra** — DBLP profile added
  (`https://dblp.org/pid/443/3395.html`), in both
  `JSON-files/2-research-scholars/research-scholars-current.json` and
  `people-data.js`.
* **Amrita Paul** — personal website `https://amritapaul1618.github.io`.
* **Research areas on the cryptography scholars.** The site's
  `combinatorics` tag is labelled *Combinatorics & Number Theory*, and four
  cryptography scholars were carrying it as well as `cryptography`. The
  department confirmed they do not work in that area, so the tag was removed
  from **Pratima Jana**, **Maria Leslie**, **Ikebana Biswas** and **Sudip
  Singha**. *Combinatorics & Number Theory* goes from 22 people to 18.

  All four came in with the original site data rather than the team's
  collected JSON files, so the fix lives in `people-data.js` — an import of
  `research-scholars-current.json` will not undo it.

### Checked

All eight pills rendered on one profile: six logos at their true proportions,
two pictograms where the file is absent, no broken images. 445 tests pass.

---

## 11 December 2026 (earlier) — The official logos, and two data fixes

### Official logos on profile pages

Asked for: the services' own logos rather than the site's drawings.

The logo files themselves cannot be shipped in this repository — they are
trademarks and each owner sets its own terms — so the site is now set up to
use them the moment the department adds the files, and to carry on working
until then.

| File | What changed |
|------|--------------|
| `assets/icons/README.md` | Rewritten: the eight file names, where to download each logo, and the terms to read first. **Start here.** |
| `site-config.js` | New `profile_icons: "assets/icons/"` setting, with a comment explaining it |
| `people.js` | Each pill now holds the official logo *and* the pictogram; the `error` listener drops a logo file that is not there |
| `style.css` | `.has-img` / `.icon-missing` rules that decide which of the two is shown |

**To use a logo:** put the `.svg` file in `assets/icons/` under the name in
the README table and reload. That is the whole job.

**Nothing breaks while you collect them.** A service whose file is missing
keeps its pictogram, so the logos can be added one at a time instead of all
eight at once. Verified by loading a profile with two logo files present and
one absent: two logos, one pictogram, no broken image.

**To go back to the drawings:** set `profile_icons: ""` in `site-config.js`.

### Amrita Paul's personal website

`https://amritapaul1618.github.io` added in
`JSON-files/2-research-scholars/research-scholars-current.json` and in
`people-data.js`. The `https://` is required; a bare domain is read as a
folder on this site and the link breaks.

### Pratima Jana's research area

She works only in cryptography. `combinatorics` removed from her `areas` in
`people-data.js`. She is not in any of the team's collected JSON files — she
came in with the original site data — so `people-data.js` is where that fix
belongs.

---

## 11 December 2026 (later) — Icons in the Research profiles row

The row stays exactly where it was, under the publications on a faculty page
and under the details on a scholar's. Each pill now carries the service's icon
instead of its name.

The name has not gone: it is the pill's tooltip and what a screen reader reads
out, so nothing is lost for anyone who cannot tell the icons apart.

### Why they are not the real logos

Google Scholar, ORCID, ResearchGate, Scopus, LinkedIn and the rest are
trademarks, and this site cannot ship copies of them. Linking to someone else's
copy would break the day that site changes it, and would tell that company who
reads our pages.

So these are original pictograms: a globe, a mortar board, linked nodes, a
sigma, stacked records, and so on.

**If the department wants the official marks**, it is two steps, written up in
`assets/icons/README.md`: download each one from the service's own brand page
into `assets/icons/` with a fixed name, then add one line to `site-config.js`:

```js
profile_icons: "assets/icons/",
```

Every profile then uses those files instead. Remove the line and it goes back.
Check each service's terms first — some do not allow their mark on a third-party
site at all.

### A guard against a mistake I made twice

Exporting `people-data.js` from a database that `try-it.py` seeded writes the
demo addresses onto real people — `demo@gmail.com` onto a professor,
`hod.demo@` onto the Head — and from there to the live website.

`python server.py export` now **refuses** to run when the database holds demo
records, and says why. `--force` overrides it. The portal's own export zip
carries the same warning in its README when it applies.

### Which file does what

| File | What changed |
|---|---|
| `people.js` | `GLYPHS` and `PROFILE_LINKS`; `scholarLinks()` renders icons |
| `style.css` | `.pill-icon` and the visually-hidden name |
| `backend/server.py` | the export guard, on the command line and in the zip |
| `assets/icons/README.md` | **new** — how to swap in official marks |

Everything is linked **`?v=48`**. 445 checks pass.

---

## 11 December 2026 — The 101 research scholars

The team's collected file imported, after converting it to the shape the site
reads.

### What had to change in the file

| The team wrote | The site reads | Why |
|---|---|---|
| `google_scholar` | `links.scholar` | the eight profile links live inside `links` |
| `researchgate` | `links.researchgate` | same |
| `orcid`: `0009-0004-9418-2462` | `links.orcid`: `https://orcid.org/0009-…` | a link has to be a URL |
| `personal_website` | `website` (top level) | the personal site is **not** inside `links` |
| `areas`: "Pure Mathematics" | one of the fourteen area ids | anything else is silently dropped |
| `status`: "submitted" | `status`: "current" | not a status the site knows; moved into the designation |

The fourteen area ids were worked out from each person's own `topic`, not from
the five broad groupings — every one of the 101 matched a rule, none needed
guessing.

### Result

101 records: **96 updated, 5 new profiles, 0 rejected.** Of those, 49 carry at
least one research-profile link and 26 a personal website.

### Scholar pages now show their links

Until today a research scholar's page stopped at the office address, so the 141
links the team collected would have been stored and never displayed. The same
**Research profiles** row and **Website** line the faculty pages use are now on
the scholar pages too.

### A contaminated export, caught before it shipped

Exporting `people-data.js` from a database that `try-it.py` had seeded wrote the
demo addresses `demo@gmail.com` and `hod.demo@gmail.com` onto Ratna Dutta and
Adrijit Goswami. Rebuilt from a clean database. **Never run the export against a
database made by `try-it.py`.**

### Two test fixes this forced, both worth having

`test_public.py` assumed the register was empty and that one named scholar had
one named supervisor. Both became false the moment real data arrived. The suite
now empties the register itself, owns the scholar it tests with, and counts the
faculty-without-address figure instead of hard-coding 38. It can no longer be
broken by an import.

Everything is linked **`?v=48`**. 445 checks pass.

---

## 30 November 2026 (evening) — One question, not two

You spotted that **"Purpose"** and **"Is this a seminar?"** were
the same question asked twice — and the title of the talk made it three times.

### Now

Section 3 opens with **"What is this booking for?"**, before the date and before
anything else. The single title field below renames itself to match:

| Answer | The title field asks |
|---|---|
| An ordinary room booking — a class, a meeting, an exam | *Purpose* |
| Any of the eleven kinds of seminar | *Title of the talk* |

Section 4 is gone. What was typed in three places is typed once, and sent as both
the booking line and the talk title, so the department calendar and the Seminars
page can never disagree.

The speaker and affiliation still appear only for the three kinds where the
speaker is not the person booking; a scholar's own milestone says so in a line
instead of showing empty boxes.

### A gap this turned up

The portal's own **Book a room** form never asked about seminars at all — so a
Weekly Departmental Talk booked by a professor from inside the portal could never
reach the Seminars page. It now asks the same single question, the same way.
`api_config` was missing `seminar_types`; added.

### Which file does what

| File | What changed |
|---|---|
| `room-booking.js` | section 3 rebuilt, section 4 removed, one title field that renames itself |
| `portal/bookings.js` | the same question on the portal's booking form |
| `backend/bookings.py` | `seminar_types` added to `api_config` |
| `style.css`, `portal/portal.css` | the seminar fields inside section 3 |

The field is now labelled simply **Purpose**, on both forms. It matches the
column heading already used in *My requests* and in the office queue.

Everything is linked **`?v=48`**. 445 checks still pass.

---

## 30 November 2026 (later) — Dashboards and a schedule calendar

### A dashboard for each login

The portal now opens on **Dashboard** for everybody, and each role sees its own
work. One screen, four versions — the server decides what to send, so nobody can
see another role's queue by opening the page.

| | Sees |
|---|---|
| **Office** | With you now · Ready to confirm · Waiting on the Head · On today · Next seven days, plus the queue and what is ready to confirm |
| **Head** | For your approval · Approved, with the office · Still with the office · On today · Next seven days, plus what is waiting |
| **Faculty / scholar** | Your requests waiting · Your bookings to come · What is on in the department |
| **Admin** | The figures, and the website's own counts. **No work lists** — the admin acts on nothing |

Warnings sit at the top when they apply: online booking switched off, the Head's
approval step switched off, standing approval in force.

### A schedule calendar

**Schedule** in the menu: a month of every room in one grid, with month arrows, a
room filter, a Today button and a day panel underneath. Green dot = confirmed or
approved, amber = still being decided.

Everybody signed in can see it — but **who asked** for a room is held back from
ordinary members, exactly as on the public booking calendar. The office, the Head
and the admin see the names.

### Which file does what

| File | What changed |
|---|---|
| `backend/bookings.py` | `api_dash()` and `api_schedule()`, both role-gated |
| `portal/bookings.js` | `viewDash()` and `viewCalendar()`; Dashboard and Schedule put at the top of the menu |
| `portal/portal.js` | every role now lands on the dashboard; the admin's old Overview is still there as **Full overview** |
| `portal/portal.css` | the tiles, the compact list, the calendar grid, and the phone layout for all three |

Everything is linked **`?v=48`**.

### Two bugs found while building it

* `api_dash` used `u.get("name")`, but a user row is a `sqlite3.Row`, which has
  no `.get()`. It returned a 500 for every role. Caught by looking at the screen
  rather than by a unit test, which had passed a dict.
* The portal's `fmtDate` prints a time as well, so a booking on `2026-12-09`
  showed as *Dec 09, 2026, 05:30 AM* — UTC midnight read in Indian time. A plain
  day is now formatted without a clock.

### Checked

445 checks pass — **28 new**, covering what each role is and is not sent, that a
faculty member gets no names in the schedule, the room filter, a bad month, and
that a stranger gets neither screen.

---

## 30 November 2026 — Seminars

The eleven kinds of seminar, asked for on the booking form, published in one
click, with a calendar people can subscribe to.

### How it works now

1. Somebody books the seminar hall and chooses **Kind of seminar** on the form.
2. They give the **title of the talk**, and an **abstract** if they have one.
   For a Weekly Departmental Talk, a Special Talk or an Other Seminar they also
   give the **speaker** and **affiliation**. For the eight scholar milestones
   they do not: the speaker is them, in this department, and the server fills
   both in.
3. The office confirms the booking as usual.
4. On **Today**, the button now reads **Publish seminar** and asks for nothing.
5. The talk appears on the new **Seminars** page and on the Notice Board.

Nothing is typed twice, and the office no longer has to chase the host for a
speaker name after the fact.

### The eleven kinds

Self Study · Registration · Enhancement · Presentation · Extension I · II · III ·
IV · Weekly Departmental Talk · Special Talk · Other.

To add, remove or rename one, edit **both** `SEMINAR_TYPES` in
`backend/bookings.py` and `TYPES` in `seminars.js`. They must match.

### The new page

`seminars.html` — upcoming talks, an archive grouped by year, a filter by kind,
and two calendar buttons. It reads `notices-data.js`, so it works on the GitHub
copy exactly as on the server. **Seminars** now sits beside News & Events in the
main menu of every page.

### The calendar

| Button | What it does | On GitHub Pages |
|---|---|---|
| Subscribe to the calendar | every future seminar appears in the person's own calendar by itself | hides itself — needs the server |
| Download upcoming (.ics) | the talks announced today | works |
| Add to calendar, per talk | one talk | works |

Times are written in UTC (Indian time minus 5:30), which every calendar app
reads the same way.

### The expiry bug, fixed

Published seminars used to **vanish the day after the talk** instead of moving
into the archive: the notice's `expires` was set to the date of the talk, and the
Past events list is built from the live list, so an expired talk was gone from
both. No expiry is set any more. Every seminar published from now on stays in the
archive.

### What a scholar's milestone looks like in a calendar

Asked during the build, and the first answer was wrong: the entry was titled with
the thesis topic alone, so three Registration Seminars in a week were three
unlabelled paper titles. Now:

| | The calendar entry reads |
|---|---|
| Scholar milestone | `Registration Seminar — Rahul Bera` |
| Talk | `Lattices after NIST — A Visitor` |

The milestone's talk title moves into the description, along with the
**supervisor**; a talk names a **host** instead. Fixed in `event_summary()` /
`event_description()` in `backend/server.py` and mirrored in `seminars.js`.

### Which file does what

| File | What changed |
|---|---|
| `backend/bookings.py` | `SEMINAR_TYPES`, five new columns, `read_seminar()`, publishing reads the booking |
| `backend/server.py` | the `.ics` writer and two feed endpoints; `sem_type`, `start`, `end`, `host` allowed on a notice |
| `room-booking.js` | the "Is this a seminar?" block, shown only when a kind is chosen |
| `seminars.html` / `seminars.js` | **new** — the page and its renderer |
| `portal/bookings.js` | **Publish seminar** with nothing to type |
| `style.css`, `portal/portal.css` | the seminar block, the page, the tag in Today |
| every page's menu | **Seminars** added beside News & Events |

Everything is linked **`?v=48`**.

### Checked

417 checks pass — **35 new**, covering all eleven kinds, the refusals, the
scholar's speaker being filled in automatically, publishing with an empty body,
the expiry fix, and the calendar file (UTC conversion, escaping, line folding).

---

## 29 November 2026 — Phone and tablet, and a bug the CSP had hidden

You asked me to make sure everything shows on the other views. Screenshots were
taken at **320, 390, 820 and 1280 px** of the booking page in all four of its
states, the office, Head and records screens, and the main public pages.

### The one that mattered: broken images instead of initials

Not a layout problem, and not something you could see on the GitHub preview.

The security headers added on 25 November include `script-src 'self'`, which
forbids inline event handlers. Three files were still using
`onerror="…this.remove()"` **inside the markup** to fall back to a person's
initials when their photo file is missing. The browser refused to run it, so on
the CIC server every person without a photo got a **broken-image icon**. With no
photos uploaded yet, that is all 175 of them, on the people pages, every profile
page, and the student tiles.

| File | Was | Now |
|---|---|---|
| `people.js` | inline `onerror` on each photo | one `error` listener in the capture phase |
| `students.js` | inline `onerror` on each tile | the same |
| `portal/portal.js` | inline `onerror` on the photo preview | the same |

`error` does not bubble, so each listener sits in the **capture** phase, which
catches images added later as well. The CSP was not weakened to fix this.

### Phone and tablet fixes

| Where | Was | Now |
|---|---|---|
| Portal header | the title and "Signed in as…" drew on top of each other below ~430 px | wraps to two rows |
| Portal section menu | scrolled sideways, so **Booking records** and **Forms** sat off the right edge with nothing to say they were there — on tablets too | wraps; every section on screen from 980 px down |
| Office queue counters | five cards, one per row | two across on a phone |
| Wide tables | scrolled sideways with no hint | a soft shade on the right edge that fades out at the end of the scroll |
| The new note box | stretched to the full height of its row on a phone | normal height, **Save line** full width beneath |
| Forms & downloads | the PDF icon sat alone above the title; Download floated right | icon beside the title, Download full width underneath |

### Files changed

`portal/portal.css`, `style.css`, `people.js`, `students.js`, `portal/portal.js`.
No backend change. Everything is linked **`?v=48`**.

### Checked

382 checks still pass. Nothing on the booking switch changed — it was screenshot
again at every width to confirm.

---

## 28 November 2026 — Switching online booking off

A switch for the office, and an honest message when the server is unwell.

### What to do, in one line

The office signs in, opens **Booking requests**, and unticks **Online booking form
on the website**. The website stops taking requests and shows a red notice. Tick it
again to reopen. Nobody else can move it.

### Which file does what

| File | What changed |
|---|---|
| `backend/bookings.py` | `public_booking_note` added beside the existing `public_booking`. `public_on()` now guards only the two steps that create a request. `api_open_config` reports the switch instead of refusing. `api_settings` accepts the two keys from the office only. The office, Head and records screens all report the state. |
| `portal/bookings.js` | The switch and its optional note on **Booking requests**; a read-only red banner on **Approvals** and **Booking records**. |
| `portal/portal.css` | `.bk-stop`, `.bk-switch.is-stopped`, `.bk-note-row`. |
| `room-booking.js` | An 8-second wait on every call; one red notice for all four reasons the form cannot be used; the calendar kept when booking is off. |
| `room-booking.html` | `id="bkHelp"` so the "How it works" panel can be swapped for counter instructions. |
| `style.css` | `.rb-alert` and `.rb-gap.is-flat`. |
| `backend/test_bookings.py` | 28 new checks. |
| `BOOKINGS.md` | New sections **8e** and **8f**. |

Everything is linked `?v=48`. Nothing else on the website changed.

### The message

> **Online booking is not available at this moment. Please contact the department
> office for offline booking.**

The same sentence for all four cases — switched off, server slow, server down, no
server at all — because what the visitor has to do is the same every time. Only the
line underneath differs. It is written once in `room-booking.js` as `SORRY` and once
in `backend/bookings.py` as `FORM_OFF`; **change one and change the other.**

### Switching off stops new requests and nothing else

Deliberately still working while it is off:

* the queue the office and the Head are already working through;
* the **availability calendar** — free slots are listed, just not clickable, because
  somebody walking to the office still wants to know what is free;
* the **"give this room back"** links in confirmation e-mails. This one was a real
  trap: those endpoints used to be behind the same guard, so switching booking off
  would have trapped everyone in bookings they already held;
* booking from inside the portal, for faculty, scholars and staff.

### The slow-server case

`fetch` has no timeout of its own, so before this a slow server left the page on
"Loading the booking form…" indefinitely. There is now an 8-second wait, and 502,
503 and 504 from nginx are recognised too. The first three cases draw a **Try
again** button.

### How to change the wording

Both copies of the sentence, then rebuild nothing — they are plain files:

```
room-booking.js      const SORRY = '…'
backend/bookings.py  FORM_OFF = ("…")
```

The optional extra line is typed by the office in the portal; it does not live in
the code.

### Checked before it was handed over

* 230 + 62 + 47 + 43 = **382 checks pass** (28 of them new).
* Screenshots taken of all four states of the booking page, plus the office and
  Head screens.

---

## 26 November 2026 — The data-entry guide

You asked for a PDF: a complete step-by-step guide for putting the collected
faculty and student data in, in one document, remembering that ResearchGate,
Google Scholar and personal-website links were collected too.

### What was added

| File | What it is |
|---|---|
| `docs/GUIDE-data-entry-faculty-and-students.pdf` | The guide. 24 pages, five parts. |
| `docs/TEMPLATE-people.json` | Blank record for faculty, scholars, postdocs, staff. |
| `docs/TEMPLATE-students-current.json` | Blank current-batch file. |
| `docs/TEMPLATE-students-alumni.json` | Blank alumni file. |
| `docs/README.md` | Says which file in `docs/` is which, and which older ones it replaces. |

Nothing on the website changed. No page, no script, no style, no backend file
was touched, so the asset version stays at **v39** and nothing needs
re-uploading except the new `docs/` folder.

### The point of the guide

Google Scholar, ResearchGate, ORCID, Scopus, MathSciNet, DBLP, arXiv and
LinkedIn live **inside** the `links { }` block. The personal website is a field
of its own, `website`, **outside** it — and so is `cv`. Put a website inside
`links` and it is dropped without any error: the link simply never appears on
the profile page. That trap is Part 0.2 of the guide, repeated in Step 6 and
again in the troubleshooting table, because it is the one mistake the collected
data invites.

### Said plainly in the guide

* **Students have no individual photos.** The Students page has nowhere to show
  one. Faculty, scholars, postdocs and staff each do.
* `type` must be typed on every faculty record. Leave it out and the person is
  filed as a research scholar, with no error shown.
* Most of the 175 people still have no e-mail address, which is what the
  room-booking form needs to recognise someone.

### How the guide is maintained

It is generated from a script, not typed. If a field name or a step changes,
the guide is rebuilt rather than patched by hand.

---

## 25 November 2026 (evening) — The approval flow, as you spelled it out

Seven decisions, all built.

### Seminar halls only

Every room needed the Head's approval, **classrooms included** — a make-up class
in NC-141 was landing on his desk. Halls now need him; classrooms are the
office's to confirm. It stays a tick per room in Rooms & halls, and existing
installs are put right once on startup without overwriting a deliberate choice.

### Two people after the same slot

A double booking was already impossible. What this adds is the choosing. When
the office forwards or confirms a contested slot, the checklist now lists
everyone else who wants it, **oldest request first**, marks who asked first, and
lists separately the other requests for that room that day that do not overlap.
Each overlapping one has a tick box; the button changes to read *"Forward, and
refuse 2 others"* once anything is ticked, so nobody turns three people down by
accident.

**One reason, typed once, is required** — and each applicant gets their **own**
e-mail, never a group one, so nobody sees anybody else's address. Only requests
actually shown on screen can be refused; the server checks the list again.

### The Head's page

Two proper lists now, in place of *"the last few you decided"*:

* **Approved** — last 50, each showing whether the office has confirmed it yet,
  with a count in the heading of how many are still with them, and Withdraw
* **Rejected** — last 50, **with the reason given**

Anything older is in Booking records, which he has in full.

### Clearing several at once

| Who | What |
|---|---|
| Head | one button per **date**, one per **room**, or tick several |
| Office | one button per date: **forward** everything waiting, or **confirm** everything the Head has approved |

The office's buttons run the full checklist on each booking separately, leave
behind anything that fails, and report which and why — so a bulk click can never
wave through what a single click would have stopped.

### The Head can hand the whole step over

Approvals → **"Let the department office handle room approvals."** With it on he
is sent nothing and asked nothing: forwarding a hall approves it in his name on
the spot and sends it to the office to confirm.

**He can only switch it on when nothing is waiting for him** — the tick box is
disabled until his list is clear and says why. Otherwise those requests would be
stranded on a page he had stopped visiting. Only he can set it; the office is
told on their page when it is on.

### Queues in the order people asked

Both queues now sort **oldest request first**, and every row shows when it was
asked. The office still decides — first in the queue is information, not a rule.

| File | Change |
|---|---|
| `backend/bookings.py` | `hod_approval_off` setting with its guard; `competitors()`, `same_day()`, `refuse_others()`; `api_office_many()` for the office's bulk buttons; `decide-many` gained a room filter; queues ordered by arrival; classrooms seeded and migrated off the Head; `decided_at` added to what the browser gets |
| `portal/bookings.js` | the competing-requests block and its reason box; the self-labelling button; Approved and Rejected lists; the handover switch; per-room and per-date bulk buttons; asked-on column |
| `portal/portal.css` | the rivals block, the reason field, the asked-on line |
| `backend/test_bookings.py` | **202 checks** (was 165) — 37 new, covering every rule above |
| `BOOKINGS.md`, `HOW-TO-UPDATE.md` | rewritten to match |
| all 17 HTML files | `?v=48` |

Unchanged, as you said: who may book, the office checklist, the office
"confirm as soon as the HoD approves" switch, and every e-mail.

**354 checks** across four suites: 202 + 62 + 47 + 43.

---

## 25 November 2026 — Department forms, and three booking fixes

### New: forms people can download

The blank forms the department hands out — CL leave, sick leave, restricted
holiday, and whatever else the office issues. The office puts them up in the
portal; anybody downloads them from the website without signing in.

**Where people find them:** a small **Forms** link in the header of every page,
beside Room Booking — the same treatment you chose for the booking system.

**Where the files actually live:** `uploads/forms/`, served straight from disk
by nginx. So **the downloads keep working even if the Python portal is
stopped**, and they work on GitHub Pages with nothing running at all. The list
of forms is `forms-data.js`, written by the portal exactly the way
`people-data.js` and `notices-data.js` are.

**What the office gets** — Portal → **Forms**:

| | |
|---|---|
| Add | a title, the file (PDF or Word, up to 10 MB), and optionally a group and one line of explanation |
| Replace | a newer version of a form **keeps the same download link**, so anything already printed or e-mailed still works |
| Hide | take a form off the website without losing it — for when one is out of date and the new one has not arrived |
| Reorder | ▲ ▼; the public page keeps your order, and each group sits where its first form does |
| Delete | removes the file as well |

The public page groups the forms, shows a PDF or Word badge, the file size and
when each was last updated, and has a search box for when the list gets long.

**What is checked on upload:** the file must really be a PDF or a Word file —
the first bytes are read rather than the name trusted, and a `.docx` is opened
as a zip and must contain the `word/` folder a genuine Word document has. Under
10 MB. The stored filename is made from the title, never taken from the upload,
so a crafted name cannot escape the folder. Two forms with the same title get
`-2`, `-3`; nothing is overwritten by accident. Every add, edit, reorder and
delete is in the activity log with who did it.

Uploading is the **office** and the **admin** — this is website content like
Notices and the Gallery, not booking authority.

| File | |
|---|---|
| `backend/forms.py` | **new** — the whole feature, server side; installed the same way `bookings.py` is, so deleting one block in `server.py` switches it off |
| `backend/test_forms.py` | **new** — 43 checks |
| `forms.html`, `forms.js`, `forms-data.js` | **new** — the public page |
| `portal/forms.js` | **new** — the Forms screen |
| `FORMS.md` | **new** — the guide, including what to check when a form does not appear |
| `style.css`, `portal/portal.css` | the download list, the badges, the add/edit panel |
| `backend/server.py` | installs the module; `forms-data.js` added to Export for website |
| all 12 public pages | the **Forms** link in the header |

### Three booking fixes you asked for

* **Booking records** were already open to the office and the Head as well as
  the admin — confirmed, nothing to change.
* **"Still to come"** is a new filter button on Booking records: confirmed
  bookings from today onwards, so the Head and the office can see what is
  coming without setting a date range.
* **Booking requests** is now in the **Head's** menu as well, read-only. The
  buttons are the office's; a line at the top says so and points him at
  Approvals. He often wants to see what is on their desk before it reaches him.

### Two late additions to the same batch

* **The Forms page asks the portal first.** It calls `/api/forms` and falls back
  to `forms-data.js` only when nothing answers — which is how GitHub Pages
  previews it. So on the department server, and when you run it on your own
  machine, a new form appears the moment it is added, with no export step. The
  export still matters for the GitHub Pages copy.
* **`try-it.py` seeds five sample forms**, so Portal → Forms and the public
  Forms page both have something on them the first time you look.

### Housekeeping

* `assets/IIT_Kharagpur_Logo.svg` is not in this build. `assets/iitkgp-logo.svg`
  is the one to keep: same artwork, but with a `viewBox` added (without it the
  file cannot be scaled by CSS at all) and the empty metadata stripped, and it
  is the name the docs and the PNG build command use. **Delete the other one
  from your folder** — unzipping cannot do it for you.
* `backend/test_forms.py` points uploads at its own throwaway folder, so no test
  run can write into the live `uploads/` folder.
* All 17 HTML files are on `?v=37`.
* **313 checks** across four suites: 165 + 62 + 47 + 43.

---

## 25 November 2026 — The admin monitors through the record, and nothing else

Last time the admin lost the *power* to decide a booking, but kept the screens:
**Booking requests**, **Approvals** and **Today** were still in its menu, with
their office-and-Head wording and a Withdraw button. That still reads as booking
authority, which is what you said. Gone now.

### What the admin's Rooms menu is

| Before | Now |
|---|---|
| Book a room | Book a room |
| Booking requests | — |
| Today | — |
| Approvals | — |
| Booking records | **Booking records** |
| Rooms & halls | Rooms & halls |

**Booking records** is the whole history — every booking, every state,
searchable by reference number, name, e-mail, roll number, phone, purpose or
room, with the step-by-step story of each one. That is how the admin monitors
everything, and it is the only booking screen it has.

**Withdraw is gone from the admin too.** It was kept last time as damage
control; "the log only" settles it. If a room has to be freed in a hurry the
office does it, or that person gets the `office` role in Accounts — which is
itself recorded in the activity log.

### Three tiers instead of two

| | |
|---|---|
| `may_office()` / `may_hod()` | may **act** |
| `may_desk()` **(new)** | may open the **working screens** — queue, Approvals, Today, the checklist. Office and Head only |
| `may_watch()` | may read the **records**. Office, Head and admin |

| File | Change |
|---|---|
| `backend/bookings.py` | new `may_desk()` and `require_desk()`; `api_queue`, `api_hod`, `api_today`, `api_office_check` and `api_revoke` moved to it; `may_watch()` now covers the records alone; the refusal message points the admin at Booking records |
| `portal/bookings.js` | the admin's menu loses Booking requests, Today and Approvals; the records page carries a note explaining the account's part and how to grant the `office` role |
| `backend/test_bookings.py` | **165 checks** (was 161) — the admin is refused on all four screens and on Withdraw, and the office is checked to still have them |
| `BOOKINGS.md`, `HOW-TO-UPDATE.md` | roles table and reasoning rewritten |
| all 17 HTML files | `?v=36` |

Unchanged: the admin still owns rooms, accounts, blackout dates, the ordinary
booking rules, Export, Backup & restore and System health. Standing approval
stays the Head's.

---

## 24 November 2026 (evening) — The admin can watch, but not decide

You noticed the admin account could reject a booking and asked whether it should
be able to. It should not, and now it cannot.

### The reasoning

Deciding a booking is an authority decision, not a technical one. The whole
point of splitting approval from confirmation is that **two different people
touch each booking** — one account able to do both steps removes that control in
a single click. The person who can reset passwords and edit room records is not
the person the department has asked to decide who gets the seminar hall.

### What changed

`may_office()` and `may_hod()` used to return true for `admin` as well. They now
mean *may act as* and cover only the real role; a new `may_watch()` covers the
screens that only show things.

| The admin can | The admin cannot |
|---|---|
| see the office queue, Approvals, Today and the booking records | forward, return, refuse, approve, confirm |
| open the pre-forward checklist, as **See the checklist** (nothing to press) | clear a whole date, or approve several at once |
| **withdraw** a confirmed booking | mark a no-show, or put a booking on the Notice Board |
| change the booking rules — hours, how far ahead, blackout dates | give the Head's **standing approval** (`auto_rooms`, `auto_until`) |
| rooms, accounts, System health, everything else as before | |

**Withdraw was kept on purpose.** It frees a room rather than claiming one, and
everyone involved is e-mailed, so it cannot be done quietly — which is exactly
what you want available when a clash turns up at short notice.

**Standing approval was taken away** because it decides which bookings skip the
Head altogether. That is his to give, not the system keeper's.

Each of those pages now carries a note at the top explaining the limit, and the
buttons are simply not drawn. The server checks again on every request, so a
page left open from yesterday cannot get round it.

| File | Change |
|---|---|
| `backend/bookings.py` | `may_office` / `may_hod` narrowed; new `may_watch()`, `require_watch()`, `no_entry()`; read endpoints moved to `require_watch`; `revoke` widened to the admin; standing approval restricted to the Head; `api_config` returns `watch_only` |
| `portal/bookings.js` | `canOffice()`, `canHod()`, `watchOnly()`, `watchNote()`; every decision button drawn only for the role that may press it; the checklist gained a read-only form |
| `portal/portal.css` | `.bk-watch`, the note at the top of a page you may read but not act on |
| `backend/test_bookings.py` | **161 checks** (was 138) — 23 of them on exactly what the admin may and may not do |
| `BOOKINGS.md`, `HOW-TO-UPDATE.md` | a roles table that now matches the code, and the reasoning |
| all 17 HTML files | `?v=35` |

If somebody needs to act on bookings, give them the `office` role in
Portal → Accounts rather than the admin one. That change is itself recorded in
the activity log.

---

## 24 November 2026 (later still) — Booking records: search by reference number

You looked at "Recently decided" on the Head's page and said it was not the
useful thing — what is wanted is a way to see **all** past approvals, sorted,
and searched by reference number. Agreed, and done.

### The new screen

Portal → **Booking records**, for the office, the Head and the admin. Every
booking ever made, whatever became of it.

| | |
|---|---|
| **Search** | one box covering the reference number, the name, the e-mail address, the roll number, the phone number, the purpose and the room name |
| **Filter** | by state, each button carrying a live count — everything, confirmed, waiting for the office, with the Head, with the office, refused, cancelled — and by room, and by date range |
| **Sort** | click any column heading (reference, date, room, who asked, state); click again to reverse |
| **Open a row** | the whole record: the request, who asked, what happened and when, and a step-by-step list of every action with the person who took it |
| **Link to one** | `#bkrecords/42` opens that record directly |

### What changed on the Head's page

"Recently decided" is now **the last five only**, with a link to the records.
The question it was trying to answer — "what happened to MA-B-2026-0042?" — gets
asked months later, and belongs in something you can search rather than a list
that scrolls off the bottom of a to-do page.

Two buttons there were also offering something the server would refuse: **Put on
Notice Board** appeared on bookings the office had not confirmed yet. It is now
replaced by the words *"the office has still to confirm it"* until it is.

| File | Change |
|---|---|
| `backend/bookings.py` | new `api_records()` and `api_record()`, `record_query()`, `RECORD_FILTERS`, `RECORD_SORTS`, `PER_PAGE`; two new routes |
| `portal/bookings.js` | new `viewRecords()` and `recordDetail()`, registered as `bkrecords` and added to the menu; the Head's recent list trimmed to five; the Notice Board button guarded |
| `portal/portal.css` | the search bar, filter buttons, sortable headings, the opened-out record and its step-by-step list |
| `backend/test_bookings.py` | **138 checks** (was 112) — search by every field, each filter, both sort directions, paging past the end, one record in full, and that a made-up sort order is ignored rather than run |
| `BOOKINGS.md`, `HOW-TO-UPDATE.md` | new sections |
| all 17 HTML files | `?v=34` |

**On the sort order being safe:** the column to sort by is picked from a fixed
table in the code, never built from what the browser sends. There is a test that
sends `sort=nonsense';DROP TABLE bookings;--` and checks that it is quietly
ignored and the table is still there.

---

## 24 November 2026 (later) — The Institute logo is now our own file

You sent the logo, so it is in place and the last outside image has gone.

| File | Change |
|---|---|
| `assets/iitkgp-logo.png` | **new** — the crest at 204 × 229 with a transparent background, 8 KB. This is what every page shows. |
| `assets/iitkgp-logo.svg` | **new** — the vector original you sent, with a `viewBox` added so it scales, and the empty metadata block stripped. Keep it for posters, slides and anything printed. |
| `footer.js`, `room-booking.js`, `portal/portal.js` | the "if the logo is missing, fetch it from NPTEL" fallback was deleted. There is nothing to fall back to any more. |
| `backend/server.py`, `deploy/nginx-site.conf`, `deploy/apache-site.conf` | `img-src` in the security policy went from `'self' data: https://nptel.iitkgp.ac.in` to `'self' data:` — **the site now refuses images from any outside server at all** |
| `portal/portal.css` | `object-fit: contain` on the portal header logo, so the crest keeps its shape in the 52-pixel box |
| `assets/README.md`, `HOW-TO-UPDATE.md`, `SECURITY.md` | rewritten to match |
| all 17 HTML files | `?v=33` |

No HTML changed for the logo itself — the pages were already asking for
`assets/iitkgp-logo.png`; the file simply exists now.

Also in this batch: `backend/try-it.py` now seeds **one sample booking in each
state** — two confirmed, one approved and waiting in the office's "Ready to
confirm", one sitting with the Head, one just arrived on the office desk — so
every screen has something on it the first time you open it and the whole
approve-then-confirm flow is visible without creating it all by hand.

---

## 24 November 2026 — Plain page headings, approve-then-confirm, and a safer server

Three things were asked for: take the maroon strip off every tab except the home
page, do the "betterment" items proposed earlier, and change the booking flow so
that the Head approving is no longer what tells the person who asked.

### 1. The maroon strip is gone from the inner pages

**Before:** Academics, Students, Publications and News & Events each opened with a
400-pixel maroon band. Research, People and Contact did not, so the site did not
look like one site.
**Now:** all of them open the way Research does — breadcrumbs, a small gold
eyebrow, a dark serif heading and one line of intro, on white. The home page is
untouched. Faculty profile pages keep their dark header, because a person's photo
sits inside it and it reads as a card rather than a strip; say the word and it goes
too.

| File | Change |
|---|---|
| `style.css` | `.page-hero` is now white with dark text, no fixed height, no `∫ ∑ π ∞ ∇` watermark. The old maroon treatment was moved to `.page-hero.profile-hero`, which only profile.html uses. `.breadcrumbs` recoloured for a light background. |

Nothing in any HTML file changed for this — one rule in one stylesheet does all of
it, so it is easy to undo.

### 2. The Head approves, the office confirms

**Before:** the moment the Head pressed Approve, the confirmation e-mail went to
the person who asked.
**Now:** his approval sends nothing to them at all. The booking moves into the
office's **Ready to confirm** list, and the e-mail goes out only when the office
presses **Confirm booking** — To the person who asked, Cc the office, Cc the
faculty advisor if one was named. This is true of all three ways a request gets
approved: the Head pressing Approve, the Head clearing a whole date at once, and
the standing-approval rule applying by itself.

Everyone can see where a request is stuck:

* the person who asked sees *"Approved by the HoD — office to confirm"*;
* the office has two counters, *with the Head, not yet approved* and *approved —
  ready for you to confirm*;
* the Head has a table, *Approved by you — waiting for the office to confirm*;
* System health warns if anything has been unconfirmed for more than two days.

**The office can switch this off.** A tick box at the bottom of Booking requests,
*"Confirm as soon as the Head approves"*, sends approvals out immediately. It
belongs to the office — the Head cannot change it from his page — and it is off to
begin with.

**Nothing leaves the office desk unchecked.** Forward and Confirm now open a
checklist first: is the room really free, is the date inside the booking window, is
the room big enough, is there an address to write to, is anybody else asking for
the slot, has this person failed to turn up before. A red ✕ stops it; an amber ! is
a judgement call. The same checks run again on the server when the button is
pressed, so a stale page cannot wave anything through.

| File | Change |
|---|---|
| `backend/bookings.py` | new `confirmed` / `confirmed_by` / `confirmed_at` columns (added automatically to an existing database); `approve()` no longer e-mails the asker and takes a `confirm_now` flag; new `confirm_booking()`, `office_checks()`, `blockers()`, `api_office_check()`, `status_label()`; new `mail_awaiting_office()`; `api_queue` returns a `to_confirm` tray; `api_hod` returns `awaiting_office` and a `days` list; `decide-many` accepts a `date`; `office_auto_confirm` setting, writable by the office; the Notice Board and the "confirmed, still to come" list now require `confirmed = 1`; withdrawing an unconfirmed booking says "not approved" rather than "cancelled", because the asker was never told it was approved |
| `portal/bookings.js` | the checklist panel; the **Ready to confirm** table; the confirm-on-approval tick box; **Clear a whole day** buttons on the Head's page; the Head's *waiting for the office* table; the status chip shows the in-between state in amber |
| `portal/portal.css` | styles for the checklist, the tick box and the day buttons |
| `backend/test_bookings.py` | 112 checks (was 76) |

### 3. The betterment items

| What | Where | Why |
|---|---|---|
| **Content-Security-Policy** | `backend/server.py` (`CSP`), and the same line in both deploy configs | the browser now refuses to run any script that is not one of our own files. This is the single biggest protection against a script smuggled in through a notice or a booking title. |
| **No script written inside a page** | new `contact.js`; the logo fallback moved into `footer.js`, `room-booking.js`, `portal/portal.js`; `onload=` / `onerror=` attributes removed from `contact.html` | a strict policy forbids them, and they were the only ones left |
| **The logo is served from our own site** | new `assets/` folder, `assets/README.md`, all 16 pages | it used to be fetched from `nptel.iitkgp.ac.in` on every page load. Drop `assets/iitkgp-logo.png` in and that stops; until then it still falls back, so nothing breaks. |
| **The website no longer depends on Python** | `deploy/nginx-site.conf`, `deploy/apache-site.conf`, new `portal-down.html` | nginx used to hand *every* request to the portal, so a Python fault took the whole site down. It now serves the pages itself and passes on only `/api/` and `/portal/`. If Python stops, the website keeps working and only signing in and booking are affected. |
| **Backups that survive the machine** | new `deploy/backup-offsite.sh`, new `python3 server.py backup` | the existing six-hourly backup sits on the same disk as the database. This script copies it elsewhere; set it up once from the instructions at the top of the file. |
| **System health page** | `backend/server.py` (`system_report()`, `/api/admin/system`), `portal/portal.js` (`VIEWS.system`) | Admin → System health: database, disk space, backups, off-site copy, e-mail, HTTPS, failed sign-ins, locked accounts, bookings nobody has confirmed, staff with no address. Green / amber / red, in plain words. |
| **A daily warning e-mail** | `backend/server.py` (`daily_health_mail_loop`) | the same list is checked once a day and e-mailed to the admins **only when something is wrong**, so a message arriving means something really does need attention. |
| **`SECURITY.md`** | new | what protects the site, what you have to do yourself, what to do when something goes wrong, and an honest list of what is still open. |

### 4. Housekeeping

* Every page now carries the same `?v=32` on its stylesheet and scripts — they had
  drifted to a mixture of 29, 30 and 31, which meant some browsers were being
  served a stale stylesheet.
* The three test suites no longer hard-code a folder path and no longer share a
  database: each run creates and throws away `backend/data-test/`, so a run can
  never be upset by an earlier one and your real `backend/data/` is never touched.
  **221 checks, all passing** (112 + 62 + 47).
* `BOOKINGS.md`, `HOW-TO-UPDATE.md` and the deploy configs were rewritten to match.
* Deleted the leftover `gallery/Dept Photo.jpeg` (4.3 MB). Nothing referenced it —
  the slideshow uses the renamed, compressed `gallery/dept-photo.jpg` — and having
  both broke the "no two names that differ only in capitals and spaces" rule.

---

## 23 November 2026 — The Head is e-mailed only when the office forwards

Requested: the HoD should get the mail only when the office forwards a request to
him. This reverses the earlier "seminar halls go straight to the HoD" decision.

**Before:** a seminar hall request e-mailed the Head the moment it was made; the
office never touched it first.
**Now:** every request — from the website or the portal — lands with the department
office. They forward a hall to the Head, which is the only thing that e-mails him,
or confirm a classroom themselves. His standing approval is applied at the moment
of forwarding, so a routine request he has already blessed is confirmed then and
there without troubling him.

| File | Change |
|---|---|
| `backend/bookings.py` | `route_new_booking()` now always returns the request to the office. `mail_forwarded()` is called from one place only, the office's Forward action. First-e-mail and confirmation wording say the office |
| `portal/bookings.js` | The office's **Forward to HoD** button restored for halls; office and Head screen text updated |
| `room-booking.html`, `room-booking.js` | The page says every request goes to the office first |
| `backend/test_bookings.py`, `test_public.py`, `test_extras.py` | Expectations follow the flow; two new checks assert the Head gets no e-mail and sees nothing until the office forwards |

**Also fixed:** `try-it.py` attributed its four sample bookings to your own address,
which used up the five-requests-an-hour limit before you could make your first
booking. They now come from a separate demo address.

---

## 23 November 2026 — Room Booking given the portal look

Requested: clicking Room Booking should open an interface like the portal login page.

The page is rebuilt on the portal shell — slim white header with the crest and
"← Back to website", a light grey background, one centred white card with the gold
top border, and the dark footer bar. The site's main navigation and the big maroon
hero are gone from this page: it is a task, like logging in, not a page to browse.

Everything inside is unchanged — the calendar, the three numbered steps, the code
step, the confirmation and the release page all now sit inside that one card.

| File | Change |
|---|---|
| `room-booking.html` | Rebuilt on the portal shell; loads `portal/portal.css` as well as `style.css`. The sidebar's three boxes folded into one short "How it works / Who approves it" note at the foot of the card |
| `portal/portal.css` | `.auth-card-wide` (1040px) and `.auth-lead`, so the same card can hold a calendar and a form |
| `room-booking.js` | Inner panels no longer draw their own card frames, which would have nested inside the page card |
| `style.css` | The old two-column page layout for this page removed |

---

## 23 November 2026 — Try it on your own computer

| File | What it is |
|---|---|
| `RUN-ON-YOUR-PC.md` | Step-by-step: unzip, two commands, and what to click to see the whole flow |
| `backend/try-it.py` | One command that builds a demo database: your address on the register, three portal logins, sample bookings so the calendar has colour |

Tested from a clean unzip: `python3 try-it.py you@example.com`, `python3 server.py`,
then a real two-step portal login and a real booking through the public form.

Delete `try-it.py` before the system goes live on the CIC server — it only exists
to make a demo database.

---

## 23 November 2026 — Availability calendar on the booking page

Requested: when someone opens Room Booking they should see the available dates and
slots in a calendar.

The page now opens on a month calendar for the chosen room. Days are marked free,
partly booked, fully booked or not available; choosing one lists what is booked and
offers the free stretches as buttons that fill the form in. Changing the room
reloads the month. The form was reordered into three numbered steps around it.

| File | Change |
|---|---|
| `backend/bookings.py` | `GET /api/bookings/open/month` — a month of bookings for one room, with opening hours and closed dates (past, beyond the window, blocked). No login |
| `room-booking.js` | The calendar, the free-stretch buttons and the reordered form. The room chooser moved above the calendar |
| `style.css` | Calendar grid, day states, legend and free-slot buttons, down to phone width |
| `backend/test_extras.py` | 11 more checks: the month shape, closed days, blocked dates, the booking window, and that no free stretch overlaps a confirmed booking |

**Fixed while testing:** the new code called a helper that only exists in the portal
module, which stopped the booking page loading altogether.

---

## 23 November 2026 — Room Booking moved into the header

Requested: no separate navigation tab, no card on the home page, just a small link
beside Admin Login called **Room Booking**.

| File | Change |
|---|---|
| all 12 HTML pages | The "Book a Room" tab removed from the main navigation; a `header-booking` link added beside Admin Login |
| `index.html` | The "Book a room" card above the Notice Board removed; the hero button put back to "Academic Programmes", which it replaced earlier |
| `style.css` | `.header-booking` outlined in maroon so Admin Login stays the stronger of the two; kept visible below 1100px like Admin Login, and icon-only on phones |
| `room-booking.html` | Breadcrumb renamed to "Room Booking" |

The page itself is unchanged.

---

## 23 November 2026 — Rooms given back, today's sheet, Notice Board (stage 1c)

Added from the list of suggestions, after "Do".

| Added | Where | What it does |
|---|---|---|
| Release link | confirmation e-mail → `room-booking.html?release=…` | One tap gives an unwanted room back. The link only opens a page; the slot is released when the button there is pressed, because mail scanners follow links on their own |
| No-show mark | Portal → Today, Booking requests | The office records that a room went unused; the count per person shows beside their name |
| Today's sheet | Portal → **Today** | One printable page of the day's bookings across every room, with times, phone numbers and what each booking needs. Print styles drop the menus |
| Key-holder | Admin → Rooms & halls | A custodian per room, named in every booking e-mail so people know who to ask for access |
| Put on Notice Board | Booking requests, Approvals | Turns an approved booking into an event notice on the home page, the calendar and News & Events. Asks only for the speaker |

**Files:** `backend/bookings.py` (release tokens, no-show, notice publishing, the
today endpoint, the custodian column), `portal/bookings.js` (the Today view and the
new buttons), `room-booking.js` (the release page), `style.css`, `portal/portal.css`
(print styles), `backend/test_extras.py` (35 new checks).

**Fixed on the phone**, which I had not checked before: the "outside organisation"
tick box stretched to the full width of the form like a text field, and a blank
spacer label left a gap above the opening-hours note. Both only showed below 900px.

---

## 23 November 2026 — Booking opened to the whole department (stage 1b)

Requested: anyone (student, faculty, HoD, staff, postdoc) can book from the home
page, giving roll number, name, faculty name, phone, slot and room; a confirmation
e-mail on request and a second one on approval, in the same thread; the faculty
advisor and the office copied in; one office account instead of two, with at most
two people signed in at a time.
Decided during the discussion: only people whose official address the department
already holds may book, a six-digit code confirms it is really them, seminar halls
go straight to the HoD while the office confirms classrooms, and a booking is shown
publicly under the faculty member's name.

**New files**

| File | What it is |
|---|---|
| `room-booking.html` + `room-booking.js` | The booking form on the website: form → six-digit code → done, with live availability |
| `backend/test_public.py` | 58 checks of the public flow |

**Changed files**

| File | Change | Why |
|---|---|---|
| `backend/bookings.py` | The register (who may book), the six-digit code step, four public addresses, the new requester fields, the hall-straight-to-HoD rule, CC'd and threaded e-mails, rate limits | The feature itself |
| `backend/server.py` | `send_mail` takes `cc` and `in_reply_to` and returns the Message-ID; `enforce_session_limit` with `"session_limits": {"office": 2}` in the config; student imports put the address in the contacts table | Threading and the shared office account |
| `portal/bookings.js` | Office and HoD screens show roll number, phone, advisor and where the request came from; the office's "Forward" button is gone for halls; warnings when addresses are missing | Matches the new flow |
| `index.html` and every page | "Book a Room" in the main navigation; a card and a hero button on the home page | The way in |
| `style.css`, `portal/portal.css` | Styles for the public form and the new columns | — |
| `JSON-files/6-students-current/example-msc-batch-2025.json` | Students can carry `email` | So students can be put on the register |

**Bugs found and fixed while testing**

* A request the office sent back and the asker corrected was never re-routed, so a
  hall request would have sat with the office for ever and the Head would never have
  seen it.
* Asking for a code was not rate-limited (only completed bookings were), so the form
  could have been used to send repeated e-mails to somebody else's address.
* Two sign-ins in the same second carry the same timestamp, so "sign out the oldest
  session" could have ended the wrong one. Now broken by row order as well as time.
* A student's e-mail in a batch file would have been written into `students-data.js`,
  which is published to the website. Addresses now go to the server-side contacts
  table instead and never leave the server.

**Still to come:** the office week/month grid, the public calendar for students,
repeating bookings, calendar attachments, approve links inside the e-mail, printable
slips, reminders, and an "endorse" link for the advisor.

---

## 23 November 2026 — Seminar hall & classroom booking (stage 1)

Requested: faculty apply for a seminar hall or classroom after logging in; the two
office staff check it and forward it to the HoD; the HoD approves; the faculty
member is e-mailed the confirmed slot; the office can see what is free and what is
booked; faculty can see whether their request is pending or accepted.
Agreed during the discussion: classrooms can be confirmed by the office, research
scholars may book as well as faculty, the public calendar will show full detail,
and the HoD gets a standing-approval switch of his own.

**New files**

| File | What it is |
|---|---|
| `backend/bookings.py` | The whole booking system, server side: tables, rules, approval flow, e-mails, `/api/bookings/...` |
| `portal/bookings.js` | The four portal screens: Book a room, Booking requests, Approvals, Rooms & halls |
| `backend/test_bookings.py` | 66 automated checks of the flow, permissions, clashes and e-mails |
| `BOOKINGS.md` | What the code does and how the flow works |
| `HOW-TO-UPDATE.md` | How to change photos, people, notices, jobs and rooms yourself |

**Changed files**

| File | Change | Why |
|---|---|---|
| `backend/server.py` | `EXTENSIONS` list + loop in `init_db()`; `import bookings` block near the bottom. Both marked `BOOKING SYSTEM` | Lets the add-on create its tables and register its addresses without its code being mixed into `server.py` |
| `portal/portal.js` | Five small edits: two new roles in `ROLE_LABEL`, the account role dropdown and the change-role prompt; `window.PORTAL` helper export; add-on hook before the menu is drawn | So `bookings.js` can add pages and menu entries without `portal.js` knowing about bookings |
| `portal/index.html` | Loads `bookings.js` before `portal.js`; versions bumped | — |
| `portal/portal.css` | Booking styles appended at the end, in their own marked block | — |

**Fixed along the way:** `window.PORTAL` was first placed above the `head()`
function it refers to, which threw `Cannot access 'head' before initialization`
and stopped the whole portal from loading. Moved below `head()`.

**Not included (later stages):** the office week/month grid, the public calendar
for students, repeating bookings, calendar attachments, approve links inside the
e-mail, printable slips, reminder e-mails.

---

## 23 November 2026 — Website fixes

| Asked for | Files changed | What was done |
|---|---|---|
| The department photo was not showing in the home slideshow | `gallery/dept-photo.jpg` (renamed from `Dept Photo.jpeg`), `gallery-data.js`, `main.js` | The file name had a space and capitals; it was also 4.2 MB and the slideshow waited for the whole download before showing any photo. Renamed, compressed to 662 KB, EXIF (including GPS) stripped, and the slideshow rewritten to build slides at once and attach each photo as it loads |
| Remove "Placements & Industry", add a "Placement" tab | `students.html`, `students.js`, `main.js`, all nav menus | Replaced by a Placement section with campus placement, internships, higher studies and the CDC link |
| Add a "Job Opportunity" tab | `students.html`, `students.js`, `students-data.js`, `style.css` | New section driven by `DEPT_JOBS` in `students-data.js` |
| Remove "Student Notices" | `students.html`, `students.js`, `main.js`, all nav menus | Section and menu entry removed |
| Link Admissions to the IIT KGP page | all 11 HTML files, `academics.html`, `main.js` | Academics ▸ Admissions, the home hero button and the search entry now open `iitkgp.ac.in/navpage/admissions` |
| Search only found faculty | `main.js`, all 11 HTML files | 40 faculty names were hardcoded in `main.js`. The index is now built from `people-data.js`, so scholars, postdocs, staff, adjunct and former faculty are all searchable — by name, supervisor, roll number or research area. `people-data.js` is now loaded on every page |
| Technical staff profiles looked like professors' | `people.js`, `style.css` | `type: "staff"` now gets a short static page — designation, e-mail, phone, office — like the scholar pages, with none of the faculty tabs |

Also: every `?v=` cache number was made the same (`23`). They were inconsistent
before (`style.css?v=19` on the home page, `v=21` on Students), which can leave
visitors looking at stale files after an upload.
