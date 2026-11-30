# Running it on your own computer

Nothing to install. Python 3.9 or newer is all you need.

Check with `python3 --version` (on Windows: `python --version`). If that fails,
install Python from python.org and tick **"Add Python to PATH"** during setup.

---

## 1. Unzip, then run two commands

Open a terminal (Windows: Command Prompt or PowerShell) in the folder you unzipped,
then:

```bash
cd backend
python3 try-it.py your.email@gmail.com
python3 server.py
```

> **Windows:** use `python` instead of `python3` in both lines.

Open **http://localhost:8000**

`try-it.py` sets everything up: the database, your e-mail on the register so the
booking form accepts you, three portal logins, and a few sample bookings so the
calendar has something in it. Run it again at any time to start over.

**Use a real address you can read, or any address at all** — nothing is actually
sent. Every e-mail is printed in the terminal window and saved as a file in
`backend/data/outbox/`.

---

## 2. What to try

### The booking form — no login
Click **Room Booking**, top right.

* The calendar shows the month for whichever room is chosen. Green days are free,
  gold partly booked, maroon fully booked, grey unavailable.
* Choose a day. What is already booked is listed, and the free stretches appear as
  green buttons. Press one — the date and time fill themselves in.
* Fill in your name, your e-mail (the one you gave `try-it.py`), a phone number and
  an advisor, then **Send me a code**.
* **Look at the terminal window.** A six-digit code is printed there. Type it in.
* The request is made and the first e-mail appears in the terminal — addressed to
  you, with the advisor and the office in CC.

### The portal — three logins
**http://localhost:8000/portal/login.html** — password `DeptMaths2026!` for all
three. After the password a code appears in the terminal; type that in too (that
two-step login is how the portal always works).

`try-it.py` prints the three addresses when it finishes. They are:

| Who | Sees | Can do |
|---|---|---|
| your address | **Admin** — people, students, notices, gallery, forms, import, export, **Rooms & halls**, and **Booking records** | Everything *except* bookings. An admin can read the records but cannot approve, forward or confirm. That is deliberate — two different people touch every booking. |
| `office.demo@…` | **The office** — Booking requests, Today, Booking records, Forms | Checks and forwards requests, **confirms** bookings, and owns the switch that turns the website's booking form off |
| `hod.demo@…` | **The Head** — Approvals, Booking requests, Today, Booking records | Approves seminar halls, sets **Standing approval**, and can switch his own approval step off |

### A whole booking, start to finish

Every request goes to the **office first**, whatever the room. This is the part
most people get wrong when they try it, so follow the order.

1. Book a **seminar hall** on the public form, and under *Is this a seminar?*
   choose **Special Talk**. Give a title, a speaker and an abstract.
2. Log in as the **office** → **Booking requests**. The request is waiting there.
   Press **Check** to see that the room is really free, then **Forward to the
   Head**.
3. Log in as the **HoD** → **Approvals** → **Approve**. Nothing is e-mailed to the
   person who asked yet — watch the terminal and see.
4. Back as the **office** → the booking is now in **Ready to confirm**. Press
   **Confirm**. *Now* the confirmation e-mail appears in the terminal, same
   subject as the first so mail programs thread them together.
5. That e-mail carries a **release link**. Paste it into the browser — it asks
   before giving the room back.
6. As the office → **Today** → **Publish seminar**. One click, nothing to type.
   Open **Seminars** in the main menu: the talk is there, with **Add to calendar**.
7. **Today** → **Print** gives the sheet for the door.
8. As the HoD → **Standing approval** → tick a room → Save. Book that room again:
   it is approved the moment the office forwards it.

### Switching online booking off
As the **office** → **Booking requests** → untick **Online booking form on the
website**. Open the booking page: the form is gone, replaced by a red notice
telling people to contact the office — but the availability calendar is still
there, and the release link from step 5 still works. Tick it again to reopen.

### Forms
As the **office** → **Forms** → add a PDF or Word file with a title. It appears on
the public **Forms** page for anyone to download, with no login.

### Also on the register, so you can book as them
`scholar.demo@…` (a research scholar) and `student.demo@…` (an M.Sc. student).
Both use the same domain as the address you gave.

---

### What will look empty, and why
The seminars page, the notice board and the people pages draw on real data. On a
fresh demo database the department's 175 people are there (from `people-data.js`)
but there are no seminars until you publish one in step 6, and no student lists
until the student files are imported. That is expected, not a fault.

---

## 3. Things worth knowing

**Nothing here touches the real website.** This is a copy running on your own
machine, at `localhost`. The GitHub copy is untouched until you upload files.

**To stop the server:** press `Ctrl+C` in the terminal.

**If the browser cannot connect,** try `http://127.0.0.1:8000` instead of
`localhost`, and check the terminal is still showing the server running.

**If port 8000 is busy,** change `"port"` in `backend/config.json` to 8080 and use
`http://localhost:8080`.

**To wipe everything and start fresh:** `python3 try-it.py your.email@gmail.com`
again. It deletes the database first.

**Do not upload `backend/config.json` or `backend/data/` to GitHub.** They hold the
accounts database. `.gitignore` already excludes them.

---

## 4. When it moves to the CIC server

Only `backend/config.json` changes — the real address, institute domains only,
HTTPS cookies and the CIC mail server. The steps are in `deploy/DEPLOY.md`, and the
booking system needs nothing extra. Delete `try-it.py` before going live; it exists
only to make a demo database.
