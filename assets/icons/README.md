# assets/icons — the profile link icons

The small icons beside a person's name on their profile page: website, CV,
Google Scholar, ORCID, ResearchGate, Scopus, MathSciNet, DBLP, arXiv, LinkedIn.

**This folder is empty on purpose, and the site works without it.**

## What is shown now

Original pictograms drawn in the site's own code (`GLYPHS` in `people.js`): a
globe for a website, a mortar board for Google Scholar, linked nodes for
ResearchGate, and so on. Each carries the service's name as a tooltip and for
screen readers.

They are **not** the services' own logos. Those are trademarks and the site
cannot ship copies of them. Linking to someone else's copy of a logo would also
break the day that site changes it, and would tell that company who is reading
our pages.

## Using the official marks instead

If the department decides it wants the real logos, it is two steps:

1. Download each one **from the service's own brand or press page** — most of
   them publish an SVG and the terms for using it. Save them here with exactly
   these names:

   ```
   website.svg   scholar.svg   orcid.svg     researchgate.svg   scopus.svg
   cv.svg        mathscinet.svg  dblp.svg    arxiv.svg          linkedin.svg
   ```

   Square artwork, ideally 20 × 20 or larger, monochrome if you want them to
   match the header.

2. In `site-config.js`, add one line inside `window.DEPT_SITE`:

   ```js
   profile_icons: "assets/icons/",
   ```

Every profile page then uses the files instead of the built-in pictograms.
Remove that line and it goes back. Nothing else changes, and you do not have to
supply all ten — but a name with no file will show a broken image, so add the
whole set or none.

Check the terms before you publish. Some services allow their mark only in an
unmodified form, some ask for a particular clear space around it, and some do
not allow it at all on a third-party site.
