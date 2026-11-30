# docs — the guide and the blank templates

Everything in this folder is for *you*, not for the website. Nothing here is
published, linked or read by any page; deleting the whole folder would not
change the site. It is the reference shelf.

## Start here

| File | What it is |
|---|---|
| `GUIDE-data-entry-faculty-and-students.pdf` | **The step-by-step guide.** 24 pages, faculty and students, including where every Google Scholar / ResearchGate / personal-website link goes. Read this first. |

## Blank templates — copy these, fill them in

| File | Copy it when you are adding | Covered in the guide |
|---|---|---|
| `TEMPLATE-people.json` | Faculty, research scholars, postdocs, staff | Part 1 and Part 2 |
| `TEMPLATE-students-current.json` | One current batch (BS-MS / M.Sc. / M.Tech.) | Part 3, Step 2 |
| `TEMPLATE-students-alumni.json` | Student alumni | Part 3, Step 3 |

Copy the template, save it under a new name, fill it in, then import it. Never
edit a template in place — keep it blank so the next person can copy it too.

Where the filled-in copies go:

    faculty, scholars, postdocs, staff  ->  JSON-files/1-faculty/ .. 4-staff/
    current student batches             ->  JSON-files/6-students-current/
    student alumni                      ->  JSON-files/5-alumni/

## Older files, kept for reference only

These were made earlier in the project and the three `TEMPLATE-*.json` files
above now replace them. They are harmless where they are; delete them whenever
you like.

| File | Replaced by |
|---|---|
| `profile-template.json` | `TEMPLATE-people.json` |
| `import-template-scholars.json` | `TEMPLATE-people.json` |
| `import-template-students.json` | `TEMPLATE-students-current.json` |

One file here is **not** a template and should be kept:

| File | What it is |
|---|---|
| `import-scholars-staff.json` | The real research-scholar and staff records that were already imported. Keep it as the record of what went in. |

## Rebuilding the guide

The PDF is generated, not typed. If the field names or the steps ever change,
the guide is rebuilt rather than edited by hand — ask for a new one and say
what changed.
