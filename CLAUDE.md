# deai (project agent)

Open-source Chromium extension (Manifest V3) that hides LinkedIn posts about AI
and posts written by AI. Started 2026-12-16. Breno is the maintainer; he is not
a developer, so explain changes in plain words.

- Plan and roadmap: @PLAN.md
- Code: `extension/` (plain JavaScript, no build step, no frameworks: keep it that way).
  - `src/signals.js`: AI words + AI-writing signals (community-editable).
  - `src/selectors.js`: every LinkedIn page selector. The first thing to check when it breaks.
  - `src/detect.js`: local scoring (topic, writing, traces). `src/settings.js`: defaults, the two dials, providers, error messages, `deaiDecide`.
  - `src/content.js` + `content.css`: runs on LinkedIn (the hidden-post bar). `src/background.js`: the only file that calls AI providers.
  - `ui/`: popup, welcome (first run), options. Design tokens in `ui/ui.css`, layouts in `ui/screens.css`, shared widgets in `ui/components.js`.
- Tests: `node --test test/*.test.js`. Visual previews: `python3 -m http.server 8765` (or the `test-feed` launch config), then `test/feed.html` and `test/preview.html?page=popup|welcome|options`.
- Breno is a designer: every screen change gets checked in light and dark mode, with screenshots, before calling it done.

## Rules

- **Never browse, scrape or log in to LinkedIn**. To test, use `test/feed.html`. Breno tests on the real feed himself.
- **Never type, paste or store API keys** here. Users enter their own key in the
  extension's Settings page.
- Feed text may only go to the provider the user picked. No deai server, no analytics,
  no automation on LinkedIn (auto-like, scraping, export).
- Default model for Anthropic is `claude-haiku-5-5` on purpose: users pay per post,
  and this is a cheap classification task. Defaults for other providers live in
  `src/settings.js`; check their current model names before a release.
- Visuals: GSP (`get-shit-pretty`) skills, output in `.design/`.
- Public repo: https://github.com/bamba-tsss/deai (branch `main`). Everything pushed is public: ask Breno before each push.
