# CSE 134B — HW6 Portfolio

Noah Terrell's portfolio, built with [Eleventy](https://www.11ty.dev/) 3.1.8.

**Deployed:** <https://freshanemone.github.io/cse134-hw6/>

## Build and preview

Tested with Node v24.15.0.

```bash
npm ci          # install exact versions from package-lock.json
npm run build   # generate the site into docs/
npm start       # serve at http://localhost:8080/cse134-hw6/
```

**Output folder:** `docs`

Notes:

- The site is served from a subfolder, so `eleventy.config.js` sets
  `pathPrefix: "/cse134-hw6/"` and internal links use the `url` filter.
  Locally this means browsing `http://localhost:8080/cse134-hw6/`, not the
  bare root.
- `docs/` is committed, because GitHub Pages serves it directly
  (Settings → Pages → Deploy from a branch → `main` / `/docs`). GitHub does
  not run Eleventy, so **run `npm run build` before every push** or you will
  deploy stale HTML.

## Rebuild check — Part 1 (shared layout)

Shared layout: [`_includes/base.njk`](_includes/base.njk), which includes
[`_includes/header.njk`](_includes/header.njk) (navigation) and
[`_includes/footer.njk`](_includes/footer.njk). Site-wide styles are in
[`style.css`](style.css).

Every page declares `layout: base.njk` in its front matter and contains only
its own content.

To reproduce: edit the footer text in `_includes/footer.njk`, run
`npm run build`, and the change appears on every page:

- <https://freshanemone.github.io/cse134-hw6/>
- <https://freshanemone.github.io/cse134-hw6/destinations/>
- <https://freshanemone.github.io/cse134-hw6/about/>
- <https://freshanemone.github.io/cse134-hw6/contact/>
- <https://freshanemone.github.io/cse134-hw6/experiments/>

## Rebuild check — Part 2 (generated collection)

Collection source: the Markdown files in [`destinations/`](destinations/).
[`destinations/destinations.json`](destinations/destinations.json) applies the
layout, tag, and URL pattern to every file in that folder.

- Index: [`destinations.njk`](destinations.njk) →
  <https://freshanemone.github.io/cse134-hw6/destinations/>
- Detail template: [`_includes/destination.njk`](_includes/destination.njk)

To reproduce: add a `.md` file to `destinations/` and run `npm run build`.
Nothing else changes. Adding `mount-rainier.md` produced:

- <https://freshanemone.github.io/cse134-hw6/destinations/mount-rainier/>

All collection pages are plain HTML and work with JavaScript disabled.

## Part 3 — Web Component

[`destination-weather.js`](destination-weather.js) defines `<destination-weather>`.
It fetches current conditions from [Open-Meteo](https://open-meteo.com) using the
`latitude` and `longitude` in each destination's front matter. No API key, and the
API sends CORS headers, so it works from a static site.

It is on every destination detail page, above the trip notes, because the question
it answers is whether today is worth the drive:

- <https://freshanemone.github.io/cse134-hw6/destinations/mammoth-mountain/>

Markup is in [`_includes/destination.njk`](_includes/destination.njk).

- The `#unit-toggle` button sits outside the component and changes its observed
  `units` attribute. The choice is saved in `localStorage` and restored on reload.
- Loading, success, and failure are reported in a `role="status"` region. On
  failure a **Try again** button refetches without reloading the page.
- `--dw-*` custom properties in [`style.css`](style.css) map to the site theme
  variables, so the panel follows the theme toggle.
- With JavaScript disabled the element keeps its fallback content: a link to the
  National Weather Service forecast for the same coordinates.
