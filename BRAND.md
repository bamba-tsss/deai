# deai brand guide

One page so every contribution looks and sounds like deai. If you only read one line:
**stickers on paper, one meaning per colour, plain words with a wink.**

<img src="extension/icons/icon.svg" width="96" alt="The deai icon: a pink sticker with its corner peeled over">

## The idea

deai folds AI posts away. The mark is that move: a pink sticker with its corner peeled
over. Everything else follows from "handmade, not generated": flat colours, black
outlines, slightly crooked stickers, no gradients, no shine.

## Name

- Always **deai**, lowercase, one word. Not DEAI, De-AI or DeAI.
- Wordmark: lowercase `deai` in the display face, next to the mark. Never tilted.

## The mark

- Files: [`extension/icons/icon.svg`](extension/icons/icon.svg) (master) and
  [`icon-16.svg`](extension/icons/icon-16.svg) (drawn for 16px; use it below 18px).
- The tilt is part of the drawing. **Never rotate the mark again** in CSS or art.
- Keep the white die-cut border. It's what makes the mark readable on dark toolbars.
- Don't recolour it, stretch it, add effects, or put the letters "AI" on it.
- The bottom-right corner stays clear: the toolbar counter sits there.

## Colour: one meaning per colour

| Colour | Hex | It means | Token |
|---|---|---|---|
| Black | `#000000` | You can press it (buttons, dials, the toolbar counter) | `--act`, `--ink` |
| Sprout | `#3fd17f` | Human, kept, on, fine | `--sprout` |
| Lilac | `#d6bfff` | This post is *about* AI | `--lilac` |
| Butter | `#ffdf6b` | This post *reads like* AI | `--butter` |
| Tomato | `#ff5b3a` | An AI tool left a trace, or something broke | `--tomato` |
| Flamingo | `#ff8fb1` | This is deai itself (the mark, "Recommended", brand stickers) | `--flamingo` |
| Punch | `#e8337f` | Where your keyboard is (focus ring only) | `--focus` |
| Newsprint | `#f6f1e7` / dark `#201d18` | Quiet paper for big bands | `--wash` |

Rules:
- Never use a colour for something other than its meaning. A yellow badge says
  "reads like AI", even if you meant "new".
- Text on stickers is always black, in light and dark mode. Stickers don't change
  in the dark; the page does.
- No gradients, no blends, no coloured shadows. No purple-blue "AI" palette.
- Every colour lives in [`extension/ui/ui.css`](extension/ui/ui.css). The in-feed copy
  in [`content.css`](extension/src/content.css) must match it.

## Type

- **Display** (big headlines, the wordmark): Archivo ExtraCondensed Black, shipped in
  [`extension/ui/fonts/`](extension/ui/fonts/) (SIL Open Font License). Use it big
  and rarely: one headline per screen.
- **Everything else**: the system font (`--sans`). Code and keys: `--mono`.
- The bar inside LinkedIn uses LinkedIn's own font. deai loads no fonts there.

## Stickers

- 1px black outline, one flat colour, pill shape for labels. No shadow, ever.
- Slightly crooked, like they were placed by hand: −3° to +3° in the UI, up to ±8°
  on the welcome page, README and social images. Neighbours tilt opposite ways.
- Only labels tilt. Buttons, inputs, dials and text never do.
- Nothing wobbles or animates. Movement is a quick snap (140–240ms), and it respects
  reduced motion.

## Inside LinkedIn

The hidden-post bar lives in someone else's product, so it stays quiet: LinkedIn's
background, text and corner radius. deai shows up in only three ways:
the folded mark, the reason stickers, and the Punch focus ring.

## Voice

Funny, honest, self-aware. Plain words. We're in on the joke: deai was built with AI,
can use AI, and exists to hide AI.

| Do | Don't |
|---|---|
| "Nothing hidden yet today. Suspiciously human." | "No AI-generated content detected ✨" |
| "Hides anything that so much as whispers 'AI'. Monastery mode." | "Maximum filtering intensity enabled." |
| Joke about the genre (carousels, "Agree?", "I'm humbled to announce") | Mock people who use AI, or call anyone a fraud |
| "A taste filter, not a lie detector." | "Detects AI with 99% accuracy." |
| One irony joke per screen | The hypocrisy joke three times on one page |

**Switch the jokes off** when money, keys, privacy or errors are involved. Then be
literal: say what happened and what to do next.

- "Your account has no credit yet. Add a few dollars, then try again."
- "Stays on this device and is only ever sent to Google."

## Never

Robot heads (crossed out or not), sparkles ✨, brains, neural nets, glowing orbs,
glassmorphism, 3D blobs, "no AI" prohibition signs, shields, funnels, the letters "AI"
as a graphic, stock photos of people at laptops, and any LinkedIn or AI-company logo
or trademark.

## Checklist before you open a pull request that changes how something looks

- [ ] Colours come from the tokens in `ui.css`, each used for its meaning.
- [ ] Checked in **light and dark** mode (`test/preview.html`, `test/feed.html`).
- [ ] Text reads at 4.5:1 or better; focus rings are visible.
- [ ] Copy follows the voice table, and errors are plain.
- [ ] Screenshots of both modes in the pull request.
