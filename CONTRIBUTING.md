# Contributing to deai

Thanks for helping make LinkedIn a bit more human. You don't need to be a
developer for most contributions.

## Ways to help

| You have… | Do this |
|---|---|
| 2 minutes | Open an issue: a post deai **missed**, or one it **hid by mistake** (remove names first). |
| 10 minutes | Add a signal or a word to [`extension/src/signals.js`](extension/src/signals.js). |
| 30 minutes | Fix a broken LinkedIn selector in [`extension/src/selectors.js`](extension/src/selectors.js). |
| An afternoon | Pick an issue labelled `good first issue`, or an idea from [PLAN.md](PLAN.md). |

## Setup

No build step, no npm install needed to run it.

1. Fork and clone the repo.
2. Load the `extension` folder in `chrome://extensions` (Developer mode → Load unpacked).
3. After changing code, click the ↻ reload icon on the deai card, then refresh LinkedIn.

To run the tests (needs [Node.js](https://nodejs.org) 22 or newer):

```bash
node --test test/*.test.js
```

To try things without LinkedIn or reloading the extension, start a local server
from the project folder:

```bash
python3 -m http.server 8765
```

- Fake feed with sample posts: http://localhost:8765/test/feed.html
- Fake feed with made-up class names (tests finding posts by shape): http://localhost:8765/test/feed-unknown.html
- Popup: http://localhost:8765/test/preview.html?page=popup
- Welcome / setup: http://localhost:8765/test/preview.html?page=welcome
- Settings: http://localhost:8765/test/preview.html?page=options

The previews use fake browser APIs ([`test/chrome-stub.js`](test/chrome-stub.js)).
In the setup preview, a key containing `bad` fails and any other key "connects".

## Adding a trace (a mark AI tools leave behind)

In `signals.js`, `AI_TRACES`. Mark it `"proof"` only if a person would practically
never produce it by hand; everything else is a `"hint"`. Add a test either way.

## Adding a signal (AI-writing habit)

In `signals.js`, `AI_STYLE_SIGNALS`, copy a line:

```js
{ id: "sink-in", label: "“Let that sink in”", pattern: /let that sink in/i, weight: 12 },
```

- `id`: short name for the code.
- `label`: what people read when they click **Why?** on a hidden post. Plain words.
- `pattern`: what to look for (a regular expression; ask in your PR if unsure).
- `weight`: 3 to 15. A single signal should never be enough to hide a post on
  its own at the default setting (“A little”, which hides at 60).

Add a sample text to `test/detect.test.js` that your signal should catch, and
one it should *not* catch. That's what keeps deai fair to real people.

## Rules of the road

- **Never** add anything that sends feed content anywhere except the AI provider
  the user chose. No analytics, no deai server.
- **Never** add automation on LinkedIn (auto-like, auto-comment, scraping, exporting).
- Keep it light: plain JavaScript, no frameworks, no build step.
- Be kind in issues and reviews. People's posts are people's posts; we filter
  them for ourselves, we don't mock them. Remove names from examples.

## Pull requests

- One change per pull request, with a sentence on why.
- Tests pass (`node --test test/*.test.js`).
- The maintainer reviews and merges. Releases go to the store from `main`.

## Design

deai is used by people who care about craft, so the bar is high. Start with the
one-page [brand guide](BRAND.md): what each colour means, sticker rules, voice. The design
system lives in [`extension/ui/ui.css`](extension/ui/ui.css) (tokens and components)
and [`extension/ui/screens.css`](extension/ui/screens.css) (layouts). Please reuse
those tokens rather than adding new colours or sizes, check light and dark mode,
and keep every control usable with the keyboard.
