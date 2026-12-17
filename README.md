# eduardojmesteves.github.io

Personal site for Eduardo Esteves, PhD — real-world data analyst working on population-scale
health research.

Live at **https://eduardojmesteves.github.io**

## Stack

Plain static HTML and CSS. No generator, no build step, no dependencies. GitHub Pages serves the
files as they are, from `main`.

```
index.html              the whole site, one page
assets/css/site.css     tokens first, then components
assets/js/site.js       sticky nav + the hero canvas
```

## Working on it

Edit the files and open `index.html` in a browser. That is the whole loop.

For a local server (needed only if you add anything that fetches):

```bash
python3 -m http.server 8000
```

## Deploying

```bash
git add -A && git commit -m "..." && git push
```

Pages rebuilds in about a minute. It caches CSS aggressively, so hard-refresh before concluding
that a change failed.

## Notes for future edits

- **Fonts** are Archivo (headings, labels) and Source Serif 4 (body), from Google Fonts. If they
  fail to load the page falls back to system faces and looks noticeably worse — worth checking
  after any change to `<head>`.
- **The `.band--ink` class** redefines the colour tokens locally rather than restyling each
  component. To invert a section, add the class; nothing inside needs to change.
- **The hero canvas** is a diagram of selecting a cohort against criteria. It is not a plot of
  real data and must never be captioned as if it were.
- **No email address on the page**, deliberately. Contact goes through LinkedIn.
- **No internal Merck team names** beyond "Patient-Rated Real-World Evidence" — a contractual
  constraint, not a style choice. Everything said about the UK Biobank project comes from its
  public record.
