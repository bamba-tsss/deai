# deai: the plan

> A browser extension that makes the LinkedIn feed human again.
> Open source, community-built, and every user brings their own AI key (or none).

This is the thinking behind the project: what it does, how, what's hard,
how the community side works, and the order to build it in.

---

## 1. What deai does

Two dials and one switch, all live: change them and the feed updates at once.

| Control | Options | What it means |
|---|---|---|
| **Hide posts about AI** | Off · Main topic · Any mention | How central AI has to be before a post goes |
| **How much AI writing is OK?** | None · A little · A lot · Any | Your tolerance for AI-written text |
| **Always hide posts with AI traces** | on / off | Hide when an AI tool left a clear mark, whatever the dial says |

Hidden posts **fold into a slim bar**, never deleted. The bar says why ("About AI",
"Reads like AI", "AI trace found"); **Why?** lists the reasons in plain words;
**Show post** opens it; **Never hide [name]** whitelists that person in one click.
The toolbar icon shows how many posts were hidden on the current page.

### Why dials and not a yes/no
Nearly every post has *some* AI help now. So deai scores two things from 0 to 100
(how much the post is *about* AI, and how much it *reads like* AI output) and the
dials set the cut-off. Named levels instead of a numeric slider: people think in
"a little help is fine", not in "60".

| Writing dial | Hides when the score is at least |
|---|---|
| None | 35 |
| A little (default) | 60 |
| A lot | 85 |
| Any | never |

### AI watermarks and traces
What can be detected from a browser, and how much weight it gets:

| Trace | Weight |
|---|---|
| Links copied out of an AI chat (`utm_source=chatgpt.com`, Perplexity, Copilot…) | Proof: hides |
| The chatbot's own words left in ("Certainly! Here's…", "[Your Name]") | Proof: hides |
| Chatbot citation marks (`【4:0†source】`, `turn0search0`) | Proof: hides |
| Invisible characters (zero-width, narrow no-break spaces outside French punctuation) | Hint: +15 to the writing score |
| Leftover `**bold**` / `###` markdown | Hint: +15 |
| LinkedIn's "CR" Content Credentials (C2PA) label on images | Hint: +15 |

Not detectable: statistical watermarks such as Google's SynthID for text. There is
no public text detector, so no browser extension can check them. Say so honestly.

## 2. How it works (four layers)

```
LinkedIn page
   │  new post appears in the feed (MutationObserver)
   ▼
Layer 1: topic words ─────── free, local, instant ── "about AI?" 0-100
Layer 2: writing habits ──── free, local, instant ── "AI-written?" 0-100
Layer 3: AI traces ───────── free, local, instant ── proof / hints
Layer 4: your AI model ───── optional, your key ──── better scores for 1 and 2
   │
   ▼
collapse the post, or leave it alone
```

- **Layers 1 to 3 work with no key at all.** That's the "zero setup" version
  most people will try first. It's crude but already useful.
- **Layer 3 (BYOK, bring your own key)** sends the post text to the AI provider
  *the user* picked, with *their* key, straight from their browser. No deai
  server exists, so the project costs nothing to run and nobody (including you)
  ever sees anyone's feed.
- Providers supported from day one: **Anthropic (Claude), OpenAI, Google Gemini,
  OpenRouter** (one key, hundreds of models), and **Ollama** (a free model
  running on your own computer: no key, no cost, nothing leaves the machine).
- Results are cached per post, so scrolling back up never pays twice.

### What it costs a user
A feed post is roughly 300 tokens. With a small model (Claude Haiku 5.5 at
$0.10 per million input tokens) checking 200 posts a day is about **$0.01/day**.
Ollama is free. The cost lives with each user, never with you.

## 3. The hard parts (be honest about these in the README)

1. **LinkedIn changes its page structure often.** The code that finds "a post"
   on the page will break a few times a year. That's why every LinkedIn-specific
   selector lives in one tiny file, [`extension/src/selectors.js`](extension/src/selectors.js),
   so anyone in the community can send a 2-line fix.
2. **AI-text detection is not reliable.** No tool, paid or free, can prove a
   text is AI-written. deai is a *taste filter*, not a lie detector. Say that
   plainly; it also protects real people from being "accused".
3. **False positives on the topic filter.** "AI" also shows up in a post about
   a hiring manager named Ai, or "Claude" the colleague. The AI layer fixes most
   of it; users can also edit the keyword list.
4. **LinkedIn's rules.** deai only changes what *you* see in *your* browser; it
   doesn't scrape, store, automate or post. That's the same category as the many
   existing feed-cleaner extensions. Keep it that way: never add auto-liking,
   data export, or anything that sends feed content to a deai server.
5. **Store review.** The Chrome Web Store wants a privacy policy and a clear
   reason for each permission. Draft in [`PRIVACY.md`](PRIVACY.md).

## 4. Making it a community project

You've never run one, so here's the minimum that works:

| Piece | What it is | Status |
|---|---|---|
| Public GitHub repo | [bamba-tsss/deai](https://github.com/bamba-tsss/deai) | done |
| [`LICENSE`](LICENSE) | MIT: anyone can use, fork, contribute | done |
| [`README.md`](README.md) | What it is, install, screenshots | done (screens later) |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How to help, in plain steps | done |
| Issue templates | "Selector broke", "Missed an AI post", "Wrongly hid a post" | done |
| `good first issue` label | Small tasks for newcomers | done |
| GitHub Discussions | Place for ideas without cluttering issues | done |

**The best community hook:** the *signals*. Anyone can add an "AI-ism" to
[`extension/src/signals.js`](extension/src/signals.js) (a phrase like
"Let that sink in" plus a weight) without understanding the rest of the code.
Same for keywords in other languages (Portuguese, Spanish, German…). Low effort,
visible impact, people love that kind of first contribution.

**Your role** as maintainer: review pull requests, decide what's in scope,
cut releases to the Chrome Web Store. You can let Claude do first-pass reviews.

## 5. Visuals with GSP (get-shit-pretty)

[GSP](https://gsp.jubs.studio/) is a pack of design skills for Claude Code
(brand strategy, identity, logo direction, colors, typography, UI design).
It writes its output into a `.design/` folder in this project. Good fit for:

- the **brand** (name, voice, colors, logo direction) → `/gsp-brand-brief`, then `/gsp-brand-identity`
- the **popup and settings page** look → `/gsp-project-design` on the extension UI
- a **landing page** for the GitHub Pages site → `/gsp-project-build`

What it won't do: export final PNG logos/icons or make Chrome Web Store
screenshots. For those: export the SVG it describes (or use Figma), and take
screenshots of the extension running.

Install (you run this; it writes into `~/.claude/` and asks before changing your status line):

```bash
pnpm dlx get-shit-pretty --claude --local
```

Then in a Claude Code session in this folder: `/gsp-start`.

## 6. Build order

**v0.2: great to use** (this folder, now)
- [x] Two dials with named levels + AI traces switch
- [x] AI watermark / trace detection
- [x] Welcome flow with live preview, guided key setup (auto-detects the service from the key, tests it, plain-language errors)
- [x] Redesigned popup, settings and in-feed bar; light + dark; keyboard accessible
- [x] Toolbar counter, "Never hide [name]", placeholder icon
- [ ] Try it on your own LinkedIn feed; fix selectors if needed
- [x] Brand identity with GSP: folded-sticker icon, owned palette, Archivo, [BRAND.md](BRAND.md)

**v0.1: works on my machine** (done)
- [x] Extension skeleton (Manifest V3, works in Chrome, Brave, Edge, Arc)
- [x] Keyword filter + style heuristics, no key needed
- [x] BYOK for Anthropic, OpenAI, Gemini, OpenRouter, Ollama
- [x] Collapse bar with "Show", popup with on/off + slider + "hidden today" count
- [x] Offline test page and tests for the detector
- [ ] Try it on your own LinkedIn feed, fix the selectors if needed

**v0.3: public**
- [x] Brand + icon with GSP
- [x] GitHub repo public, issues + Discussions on
- [ ] Post about it on LinkedIn (yes, the irony is the marketing)

**v0.4: store**
- [ ] Chrome Web Store listing (one-time $5 developer fee), privacy policy
- [ ] Firefox version (small changes)

**Later ideas** (let the community pick)
- "Batch mode": classify 10 posts in one AI call to cut cost further
- Per-author allowlist ("never hide posts from these people")
- Stats page: "this week deai hid 312 posts, 61% about AI"
- Other sites: X/Twitter, Medium, Substack notes
- Replace hidden post with something nice (a random good old post, a photo)
