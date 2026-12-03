# Kollimarla Jagadeep — Personal Portfolio

Static personal portfolio and one-page printable resume hosted on GitHub Pages at [https://tejajagadeep.github.io/](https://tejajagadeep.github.io/).

Built with plain HTML, CSS, and vanilla JavaScript—no frameworks, no npm, no build step, no CDNs, and no ES modules—so every page also works when opened directly via `index.html`.

## Structure

- `index.html` — Main portfolio shell, metadata, JSON-LD `Person`, and `<noscript>` fallback.
- `resume.html` — Printable A4 one-page resume rendered from the same data files.
- `404.html` — GitHub Pages fallback page using absolute root paths.
- `content/content.js` — All portfolio and resume copy, links, numbers, and dates (`window.SITE_CONTENT`).
- `content/config.js` — Section order and feature toggles (`window.SITE_CONFIG`).
- `assets/css/site.css`, `assets/css/resume.css` — Midnight Slate light/dark theme and A4 print stylesheet.
- `assets/js/common.js`, `assets/js/site.js`, `assets/js/resume.js` — Shared helpers and DOM renderers.
- `assets/img/` — Images and `favicon.svg` (optional `profile.jpg` falls back cleanly to initials `KJ`).

## Editing content

1. Open `content/content.js` and edit `window.SITE_CONTENT`.
   - Use `{years}` inside strings to automatically calculate years of experience from `profile.careerStart`.
   - Wrap text in `**...**` for **bold** highlights in Experience and Impact cards.
   - Add `visible: false` on any individual item (such as a project, job, or achievement) to hide it without deleting it.
   - Add an optional numeric `order` field on list items to control display order.
2. Open `content/config.js` to reorder sections via `sectionOrder` or flip any toggle.

## Toggles reference (`content/config.js`)

| Toggle | Default | Effect |
| --- | --- | --- |
| `impactToggle` | `true` | Shows the 6-card career impact strip under the hero |
| `aboutToggle` | `true` | Shows the About section and career goals card |
| `skillsToggle` | `true` | Shows categorized skill cards with core five highlighted |
| `experienceToggle` | `true` | Shows the Experience vertical timeline |
| `caseStudiesToggle` | `true` | Shows Problem / Approach / Result case study cards |
| `projectsToggle` | `true` | Shows featured project cards |
| `learningLabToggle` | `true` | Shows the smaller practice repositories grid under Projects |
| `credentialsToggle` | `true` | Shows Certifications, Achievements, Education, and Languages |
| `beyondCodeToggle` | `true` | Shows hobbies and optional rides/stories collections |
| `contactToggle` | `true` | Shows the Contact section |
| `photoToggle` | `true` | Displays `profile.photo` in the hero (falls back to initials `KJ` if unavailable) |
| `writingToggle` | `false` | Shows the Writing section (also requires at least one visible article) |
| `ridesToggle` | `false` | Shows click-to-load YouTube ride videos inside Beyond code |
| `storiesToggle` | `false` | Shows Wattpad story links inside Beyond code |
| `cgpaToggle` | `false` | Displays academic grades/CGPA on the portfolio Credentials section |
| `openToFreelanceToggle` | `false` | Adds the "Open to freelance" hero badge and contact note |
| `switchPanelToggle` | `false` | Shows a floating owner-only toggle tester panel (keep `false` for visitors) |

## Publishing to GitHub Pages

1. Commit your changes locally on branch `main`.
2. Push to the `tejajagadeep/tejajagadeep.github.io` repository on GitHub.
3. In GitHub **Settings → Pages**, ensure the source is set to deploy from branch `main` (`/ (root)`). `.nojekyll` ensures files are served directly without Jekyll processing.
