# <img src="extension/icons/icon.svg" width="40" alt=""> deai

**Fewer robots. More people.** deai is a free, open-source browser extension that
folds away two kinds of LinkedIn posts: the ones *about* AI, and the ones *written by* AI.

**[⬇ Download deai](https://github.com/bamba-tsss/deai/releases/latest/download/deai.zip)** · free · no account · works without an AI key · [how to install (1 minute)](#install)

<img src="docs/screenshots/welcome.png" alt="deai's welcome page: 'Fewer robots. More people.', the two dials, and a live preview of which posts get hidden">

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

### What it looks like

**In your feed:** hidden posts fold into a slim bar that says why.

<img src="docs/screenshots/feed.png" width="580" alt="Three hidden posts in the feed, labelled About AI, Reads like AI and AI trace found, one with its Why? panel open">

**The toolbar popup**, in light and dark mode: the dials, plus what deai did on this page.

<img src="docs/screenshots/popup.png" width="290" alt="deai popup in light mode"> <img src="docs/screenshots/popup-dark.png" width="290" alt="deai popup in dark mode">

**Settings:** the same dials, and the AI service you choose (or none).

<img src="docs/screenshots/options.png" width="580" alt="deai settings page with the filters and the choice of AI service">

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

## Install

deai isn't in the Chrome Web Store yet, so it takes one extra step. About a minute:

1. **[Download deai.zip](https://github.com/bamba-tsss/deai/releases/latest/download/deai.zip)** and unzip it.
   You get a folder called `deai`. Move it somewhere it can stay (Documents is fine):
   the browser runs deai from that folder, so don't delete it.
2. Open your extensions page. Copy this into the address bar:

   | Browser | Address |
   |---|---|
   | Chrome, Arc | `chrome://extensions` |
   | Brave | `brave://extensions` |
   | Edge | `edge://extensions` |
   | Opera | `opera://extensions` |

3. Turn on **Developer mode** (a switch, top right; on the left in Edge).
4. Click **Load unpacked** and pick the `deai` folder.
5. A welcome page opens: pick your dials, done. Pin deai from the puzzle-piece menu
   so you can see what it hid.

Then open LinkedIn (or refresh it if it was already open).

**"Developer mode" sounds scary.** It only lets your browser run extensions from a folder
instead of the store. Some browsers show a warning about it now and then; you can close it.
Everything deai does is in this repository for anyone to read.

**Change settings later:** click the deai icon in the toolbar, then **Settings**.

**Update:** download the new zip and put the new `deai` folder exactly where the old one
was (replace it). Click the reload arrow on deai in your extensions page, then refresh
LinkedIn. Same place, same settings; a different place counts as a new install.

**Remove:** click **Remove** on deai in your extensions page, then delete the folder.

A Chrome Web Store version is planned, which will make this a single click.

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
