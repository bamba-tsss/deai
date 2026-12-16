# <img src="extension/icons/icon.svg" width="40" alt=""> deai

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

It keeps working as you scroll: new posts are checked as LinkedIn loads them.

Works in Chrome, Brave, Edge, Arc, Opera and any Chromium browser.

> Screenshots coming soon.

## How it decides

- **Basic check (free, no setup):** rules that look for AI words, AI writing habits
  and AI traces. Fast, private, catches the obvious posts.
- **Smart check (optional):** connect an AI of your choice with your own key:
  Claude, OpenAI, Gemini, OpenRouter, or Ollama (free, runs on your computer).
  The setup takes about two minutes and walks you through getting a key.
  The basic rules run first; the AI is only asked about posts the rules would keep,
  so you pay for fewer checks.

| Service | Default model | Cost | Key starts with | Tested on a real feed? |
|---|---|---|---|---|
| Anthropic (Claude) | Claude Haiku 5.5 | about 1¢ per 200 posts | `sk-ant-` | ✅ yes |
| Google Gemini | Gemini 3.5 Flash-Lite | free tier available* | `AQ.` (older: `AIza`) | ✅ yes |
| OpenAI | GPT-6 Luna | about 1¢ per 200 posts | `sk-` | ⚠️ key check only. Help wanted! |
| OpenRouter | Gemini 3.8 Flash | depends on the model | `sk-or-` | ❓ not yet. Help wanted! |
| Ollama | Llama 3.2 | free, runs on your computer | no key | ❓ not yet. Help wanted! |

\* On Google's free tier, Google may use the text it receives to improve its products.
That text is other people's posts, so pick a paid service or Ollama if that bothers you.

Paste a key from the wrong service and deai tells you which service it belongs to
instead of failing. A key goes **only** into deai's Settings page: never into a chat,
an issue, or a screenshot.

If the AI is slow or overloaded, deai retries, switches to a lighter model, and uses
the basic check meanwhile, so the feed is never left unfiltered.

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

**Change settings later:** click the deai icon in the toolbar (pin it from the puzzle-piece
menu), then **Settings**.

**Update:** download the new version, replace the folder, then click the reload arrow
on deai in `brave://extensions` (or `chrome://extensions`) and reload LinkedIn.

A Chrome Web Store version is planned.

## Something's off?

Click the deai icon while on LinkedIn. It tells you what's happening on that page:
how many posts it checked and hid, how many are waiting for the AI, and whether the AI
answered.

- **"No posts found"**: LinkedIn changed its page. Click **Copy report** and paste it
  into a [new issue](../../issues/new/choose). The report describes the page's
  structure only; it contains no post text and no names.
- **An AI post got through** or **a human post was hidden**: open an issue with the
  template of the same name.
- **Smart check errors**: open **What [service] said** under the error to see the
  service's own message (keys are blanked out).

## Help build it

This is a community project and the easiest contributions need no coding experience:

- **Spot an AI-ism?** Add it to [`extension/src/signals.js`](extension/src/signals.js).
- **Speak another language?** Add AI words in your language to the same file.
- **deai stopped working?** LinkedIn probably changed its page. The fix usually
  goes in [`extension/src/selectors.js`](extension/src/selectors.js).

Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started, [BRAND.md](BRAND.md) for how
deai looks and sounds, and [PLAN.md](PLAN.md) for where the project is going.

## License

[MIT](LICENSE). Use it, fork it, improve it.
