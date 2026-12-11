# Research-profile icons

This folder holds the **official logos** shown on every profile page in the
"Research profiles" row — Google Scholar, ORCID, ResearchGate and the rest.

Put a logo file in here and it replaces the site's own pictogram the next
time the page loads. Nothing else to switch on.

## Already installed

| File | Service | Format |
|------|---------|--------|
| `scholar.svg`      | Google Scholar | SVG |
| `orcid.svg`        | ORCID          | SVG |
| `researchgate.svg` | ResearchGate   | SVG |
| `scopus.svg`       | Scopus         | SVG |
| `dblp.png`         | DBLP           | PNG |
| `mathscinet.png`   | MathSciNet     | PNG |

**Still to add:** `arxiv.svg` and `linkedin.svg`. Until they are here, those
two show the site's pictogram — nothing is broken.

DBLP and MathSciNet are images rather than vectors, so they are very slightly
soft on a high-resolution screen. If an `.svg` of either turns up later, drop
it in as `dblp.svg` / `mathscinet.svg` and it will be used ahead of the `.png`
— delete the `.png` afterwards to keep the folder tidy.

---

## 1. The eight file names

Save each logo in this folder under exactly this name. `.svg` is tried first
and `.png` second, so either will work — prefer `.svg`, which stays sharp at
any size:

| File name          | Service        |
|--------------------|----------------|
| `scholar.svg`      | Google Scholar |
| `orcid.svg`        | ORCID          |
| `researchgate.svg` | ResearchGate   |
| `scopus.svg`       | Scopus         |
| `mathscinet.svg`   | MathSciNet     |
| `dblp.svg`         | DBLP           |
| `arxiv.svg`        | arXiv          |
| `linkedin.svg`     | LinkedIn       |

The name must match exactly — lower case, no spaces, ending in `.svg` or
`.png`. `Scholar.svg` and `google-scholar.svg` will not be found.

**Add them one at a time if you like.** Every icon on the page carries both
the official logo and the pictogram. Any file that is not here yet simply
keeps showing its pictogram. A missing logo never leaves a broken image.

**Any shape works.** Some services publish a square mark (Google Scholar,
ORCID, ResearchGate) and others only a wide wordmark (Scopus, DBLP,
MathSciNet). The page measures each file after it loads and stretches that
icon's box to fit a wide one, so no logo is squashed and none has to be
cropped. There is nothing to set — just drop the file in.

If a wordmark reads poorly at icon size, look on the service's site for a
compact or symbol-only version of the mark and use that file instead.

---

## 2. Where to download them

### The quick way — one download covers six of the eight

**Academicons** is an icon set made for exactly this job: profile links on
academic websites.

1. Go to <https://github.com/jpswalsh/academicons>
2. Download the repository (green **Code** button → **Download ZIP**)
3. Open the `svg/` folder inside it
4. Copy out these six files and rename them as in the table above:

   | Academicons file     | rename to          |
   |----------------------|--------------------|
   | `google-scholar.svg` | `scholar.svg`      |
   | `orcid.svg`          | `orcid.svg`        |
   | `researchgate.svg`   | `researchgate.svg` |
   | `scopus.svg`         | `scopus.svg`       |
   | `dblp.svg`           | `dblp.svg`         |
   | `arxiv.svg`          | `arxiv.svg`        |

These are the real brand shapes, drawn in one colour so the eight icons sit
together as a set. The icon artwork is under the SIL Open Font License; the
brand names and logos remain the property of their owners, and using them
does not imply any endorsement.

That leaves `mathscinet.svg` and `linkedin.svg` — take those from section 3.

### The full-colour way — each service's own brand page

If the department wants each logo in its own colours (the blue Google
Scholar cap, the green ORCID circle), download them from the source:

| Service        | Where |
|----------------|-------|
| ORCID          | <https://info.orcid.org/brand-guidelines/> — the Brand Library, and the iD Display Guidelines page |
| LinkedIn       | <https://brand.linkedin.com/downloads> — the `[in]` bug, SVG |
| arXiv          | <https://info.arxiv.org/brand/logos.html> |
| Scopus         | Elsevier brand portal — <https://www.elsevier.com/> → About → Brand |
| MathSciNet     | American Mathematical Society — <https://www.ams.org/> |
| DBLP           | <https://dblp.org/> — the logo at the top of the site |
| ResearchGate   | No public brand kit; write to press@researchgate.net |
| Google Scholar | No public brand kit; Academicons above is the usual source |

**Please read each page's terms before copying a logo.** They are not alike:

* LinkedIn says to use only the files from their brand portal, never to
  recreate the logo, and never to change its colour or shape — logos found
  elsewhere on the web are not approved.
* ORCID's icons must be used as provided, without alteration, and only in
  the colourways they publish.
* arXiv requires written permission from its management team before its
  name or logo is used; write to the address on their brand page.

Using a service's logo purely as a link to a staff member's own page on that
service is ordinary practice, but the office should be the one to make that
call for the department.

---

## 3. Checking it worked

1. Put the files in this folder.
2. Open any profile with profile links, e.g. `profile.html?id=ratna-dutta`.
3. Press **Ctrl + Shift + R** (Cmd + Shift + R on a Mac) to clear the cache.

The "Research profiles" row should now show the real logos. If one is still
a pictogram, that file name does not match the table in section 1 — check
the spelling and that it really ends in `.svg`.

---

## 4. Going back to the pictograms

Open `site-config.js`, find this line near the top:

```js
profile_icons: "assets/icons/",
```

and change it to:

```js
profile_icons: "",
```

Every icon goes back to the site's own drawing. Deleting a single `.svg`
file from this folder does the same thing for just that one service.

---

## 5. What the pictograms are

The pictograms built into `people.js` (a mortar board for Scholar, a globe
for a personal website, and so on) are **original drawings**, not copies of
anybody's logo. They are there so the site is complete and lawful on day
one, with no logo files needed, and so that an icon never disappears while
you are collecting the real ones.

They live in the `GLYPHS` block in `people.js`, about 60 lines down from the
top. The comment above it explains the whole arrangement.
