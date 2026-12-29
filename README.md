# DigitalStone AI Website

Public website for DigitalStone AI, an AI consulting and automation company. Deep roots in hospitality, proven across legal, wellness, and infrastructure.

Hosted with GitHub Pages at:

https://www.digitalstoneai.com

## Overview

A multi-page static site built with Jekyll (the static-site generator GitHub Pages
runs server-side), plain CSS, and vanilla JavaScript. There is no build step on your
machine — pushing to the publishing branch is the build. GSAP powers animation.

Each page is a real, indexable URL (`/`, `/services/`, `/pricing/`, `/case-studies/`,
`/hospitality/`, `/studio/`, `/contact/`, `/privacy/`, `/terms/`) rather than a
single-page app. Content is in the HTML, so it works without JavaScript and is fully
crawlable; the animations are progressive enhancement.

## Tech Stack

- Jekyll (GitHub Pages build) with the `jekyll-sitemap` plugin
- HTML5 / CSS3 / vanilla JavaScript
- GSAP + ScrollTrigger via self-hosted files (no CDN, no Club plugins)
- Cloudflare Web Analytics (privacy-first, cookieless — optional, see below)
- Formspree for the contact form
- GitHub Pages hosting on the custom domain in `CNAME`

## Project Structure

```text
/
+-- _config.yml            Site settings + the analytics / Calendly switches
+-- _layouts/
|   +-- default.html       The page shell: <head>, nav, footer, scripts
+-- _includes/
|   +-- nav.html           Header + mobile nav
|   +-- footer.html        Footer
|   +-- icons.html         Shared SVG social-icon sprite
|   +-- analytics.html     Cloudflare snippet (emitted only when a token is set)
|   +-- scripts.html       Deferred JS tags with ?v= cache-busting
+-- index.html             Home          (permalink /)
+-- services.html          Services      (permalink /services/)
+-- pricing.html           Pricing       (permalink /pricing/, the only place prices are listed)
+-- case-studies.html      Our work: client results    (permalink /case-studies/)
+-- hospitality.html       Our work: hospitality demos (permalink /hospitality/)
+-- studio.html            Studio        (permalink /studio/)
+-- contact.html           Contact       (permalink /contact/)
+-- privacy.html           Privacy       (permalink /privacy/)
+-- terms.html             Terms         (permalink /terms/)
+-- 404.html               Not-found page
+-- digital_hq/            Digital HQ, the playable demos (see its own README)
+-- CNAME / robots.txt / favicon.ico
+-- assets/
|   +-- css/   (style.css, components.css, sections.css)
|   +-- js/    (gsap-config.js, animations.js, main.js, vendor/)
|   +-- images/
```

Each page file starts with front matter (`layout`, `page_id`, `permalink`, `title`,
`description`) and contains only its own `<section>`s. The layout wraps them with the
shared nav, footer, per-page `<title>`, meta description, canonical, and Open Graph tags.
`sitemap.xml` is generated automatically by `jekyll-sitemap` — do not hand-maintain it.

## Configuration switches (`_config.yml`)

- **`cloudflare_analytics_token`** — paste the token from your Cloudflare Web Analytics
  dashboard to turn analytics on. While it is empty, no analytics script is emitted.
- **`calendly_url`** — paste your Calendly scheduling link to activate the "Book a
  45-minute diagnostic" card on the Contact page. While it is empty, the contact form is
  the only path (by design, for now).

## Maintenance Notes

- Edit a page's content directly in its `*.html` file (home is `index.html`).
- Edit the nav, footer, or icons once in `_includes/` — every page updates.
- Update the page shell / meta in `_layouts/default.html`.
- Global styles: `assets/css/style.css`. Components: `components.css`. Sections: `sections.css`.
- Interactions (nav, FAQ, case tabs, contact form): `assets/js/main.js`.
- Home page Digital HQ window: `assets/js/office-preview.js` (draws with the game's own artwork).
- Animations: `assets/js/animations.js`. GSAP setup: `assets/js/gsap-config.js`.
- **Cache-busting:** every CSS/JS link uses `?v=N` in
  `_layouts/default.html` and `_includes/scripts.html`. Bump `N` whenever you change a
  CSS or JS file so browsers fetch the new version instead of a stale cached copy.
- The founder bio ("Who you're working with") lives on the Contact page
  (`contact.html`), with a small photo (`assets/images/jayms-henson.webp`).

## Local Preview

GitHub Pages builds the Jekyll site on push, so **no local build is required to ship** —
and GitHub Pages is always the source of truth. Note that because this is a Jekyll site,
you cannot preview by double-clicking a `.html` file: the source files must be built first.

Easiest local preview (no Ruby, no dependencies — just Python):

```bash
python tools/preview.py
```

This builds the site into `_preview/` and serves it at http://localhost:8000. Stop with
Ctrl-C. `tools/preview.py` is a lightweight local stand-in that mirrors only the small
set of Jekyll features this site uses; if anything ever looks different on GitHub Pages,
trust GitHub Pages. It is a personal local helper kept out of the repo (gitignored), so
it won't appear in a fresh clone — use `bundle exec jekyll serve` below for that.

Or, with Ruby + Jekyll installed, use the real builder:

```bash
bundle exec jekyll serve
```

Then open http://localhost:4000

## Deployment

Deployment happens through GitHub Pages on push to the publishing branch.

- Keep `index.html` and `CNAME` at the repository root.
- Keep asset paths root-absolute (`/assets/...`) so they resolve on every page URL.
- Do not add a `.nojekyll` file — the site relies on the Jekyll build.
- The repository is public; keep only public-facing files in it.
```
