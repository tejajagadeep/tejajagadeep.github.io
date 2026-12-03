# AGENTS.md

Rules for building and maintaining the personal portfolio website (`tejajagadeep.github.io`):

1. **Purpose & Target**: Personal portfolio for GitHub Pages, repository `tejajagadeep.github.io` (`https://tejajagadeep.github.io/`).
2. **Zero-Dependency Static Stack**: Plain HTML, CSS, and vanilla JavaScript only. No frameworks, no npm, no build step, no CDNs, no web fonts.
3. **File-Protocol Compatibility**: Classic `<script>` tags only (no ES modules, no `fetch`), so every page works by double-clicking `index.html` directly from the filesystem.
4. **Data & Toggles Separation**:
   - All text, links, and numbers live in `content/content.js` (`window.SITE_CONTENT`).
   - All on/off switches and section ordering live in `content/config.js` (`window.SITE_CONFIG`).
   - Every switch name ends in `Toggle`.
   - Individual items can be hidden with `visible: false`.
5. **Factual Accuracy**: Never invent facts, numbers, dates, or links. If something is missing, ask the user.
6. **Confidentiality & Privacy**: Never add a phone number, employer-internal system or project names, or client names.
7. **Workflow & Git Discipline**:
   - Work in steps: show a short plan and wait for `"proceed"`; build; tell the user what to check in the browser; when the user says `"commit"`, run `git commit` with a clear message.
   - Never run `git push` unless explicitly asked by the user.
