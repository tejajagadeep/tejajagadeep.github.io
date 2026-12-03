# Portfolio Rules

1. Personal portfolio for GitHub Pages, repository `tejajagadeep.github.io` (`https://tejajagadeep.github.io/`).
2. Plain HTML, CSS, and vanilla JavaScript only. No frameworks, no npm, no build step, no CDNs, no web fonts.
3. Classic `<script>` tags only (no ES modules, no `fetch`), so every page works by double-clicking `index.html`.
4. All text, links, and numbers live in `content/content.js` (`window.SITE_CONTENT`). All on/off switches live in `content/config.js` (`window.SITE_CONFIG`). Every switch name ends in `Toggle`. Items can be hidden with `visible: false`.
5. Never invent facts, numbers, dates, or links. If something is missing, ask the user.
6. Never add a phone number, employer-internal system or project names, or client names.
7. Work in steps: show a short plan and wait for `"proceed"`; build; tell the user what to check in the browser; when the user says `"commit"`, `git commit` with a clear message. Never `git push` unless asked.
