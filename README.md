# deai

**Fewer robots. More people.** deai is a free, open-source browser extension that
folds away two kinds of LinkedIn posts: the ones *about* AI, and the ones *written by* AI.

Yes, we see the irony. deai was built with AI, can use AI, and exists to hide AI.
At least this one works for you, and it will never post a carousel.

You choose how much you can stomach:

| Dial | Settings |
|---|---|
| **Hide posts about AI** | Off · Main topic · Any mention |
| **How much AI writing is OK?** | None · A little · A lot · Any |

Plus one switch: **always hide posts with AI traces**, the marks AI tools leave
behind (a link copied out of ChatGPT, "Certainly! Here's a polished version…" left in,
chatbot citation marks).

Hidden posts fold into a slim bar. Click **Why?** to see the reason in plain words,
**Show post** to read it anyway, or **Never hide [name]** for people you always want to see.

Works in Chrome, Brave, Edge, Arc, Opera and any Chromium browser.

> Screenshots coming soon.

## How it decides

- **Basic check (free, no setup):** rules that look for AI words, AI writing habits
  and AI traces. Fast, private, catches the obvious posts.
- **Smart check (optional):** connect an AI of your choice with your own key:
  Claude, OpenAI, Gemini, OpenRouter, or Ollama (free, runs on your computer).
  The setup takes about two minutes and walks you through getting a key.
  With Claude it costs about **1 cent per 200 posts**, paid by you to the AI service.

| Service | Default model | Tested on a real feed? |
|---|---|---|
| Anthropic (Claude) | Claude Haiku 5.5 | ✅ yes |
| Google Gemini | Gemini 3.5 Flash-Lite | ✅ yes (free tier) |
| OpenAI | GPT-6 Luna | ⚠️ key check only. Help wanted! |
| OpenRouter | Gemini 3.8 Flash | ❓ not yet. Help wanted! |
| Ollama | Llama 3.2 | ❓ not yet. Help wanted! |

Model names change every few months. If a default is retired, deai asks the service
for its newest small model by itself (Gemini, OpenAI, OpenRouter). If you try an
untested one, please [open an issue](../../issues) and say whether it worked.

### About AI watermarks

deai catches the traces that can actually be seen from a browser:

| Trace | How sure |
|---|---|
| Links copied out of ChatGPT, Perplexity, Copilot… (`utm_source=chatgpt.com`) | Proof |
| The chatbot's own words left in ("Certainly! Here's…", "[Your Name]") | Proof |
| Chatbot citation marks (`【4:0†source】`, `turn0search0`) | Proof |
| Invisible characters some models output | Hint (OpenAI says they're not on purpose) |
| Leftover `**bold**` / `###` formatting | Hint |
| LinkedIn's "CR" Content Credentials label on images | Hint |

Hidden statistical watermarks, like Google's SynthID for text, can't be checked by
anyone outside the company that made them, so deai doesn't pretend to.

No tool can *prove* a text was written by AI. deai is a taste filter, not a lie
detector. It will sometimes be wrong, which is why every hidden post can be opened.

## Privacy

- deai has **no server**. It collects nothing.
- Without an AI key, nothing leaves your browser.
- With an AI key, the text of each feed post goes **only** to the provider you
  chose, using your key, straight from your browser.
- Your key stays on your device (it's not synced).

Full text: [PRIVACY.md](PRIVACY.md).

## Install (for now, from source)

1. Download this repository (green **Code** button → **Download ZIP**) and unzip it.
2. Open `chrome://extensions` (in Brave: `brave://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the `extension` folder.
5. A welcome page opens: pick your dials, choose basic or smart check, done.

A Chrome Web Store version is planned.

## Help build it

This is a community project and the easiest contributions need no coding experience:

- **Spot an AI-ism?** Add it to [`extension/src/signals.js`](extension/src/signals.js).
- **Speak another language?** Add AI words in your language to the same file.
- **deai stopped working?** LinkedIn probably changed its page. The fix usually
  goes in [`extension/src/selectors.js`](extension/src/selectors.js).

Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started, and [PLAN.md](PLAN.md)
for where the project is going.

## License

[MIT](LICENSE). Use it, fork it, improve it.
