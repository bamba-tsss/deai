// deai signals: the easiest place to contribute.
//
// AI_TOPIC_TERMS:   words that mean a post is ABOUT AI.
// AI_STYLE_SIGNALS: habits of AI-WRITTEN text, each with a weight and a plain-language label
//                   (the label is what people see when they click "Why?" on a hidden post).
// AI_TRACES:        marks that AI tools leave behind. "proof" = almost never written by a person;
//                   "hint" = suspicious, but people can produce it too.
//
// To add one: copy a line, change it, open a pull request with one real example (names removed).
// Keep style weights small (3-15): one habit alone should never hide a real person's post.

var DEAI_SIGNALS = {
  // Matched as whole words, case-insensitive unless { caseSensitive: true }.
  AI_TOPIC_TERMS: [
    { term: "AI", caseSensitive: true },
    { term: "A.I." },
    { term: "GenAI" },
    { term: "gen AI" },
    { term: "artificial intelligence" },
    { term: "machine learning" },
    { term: "deep learning" },
    { term: "LLM" },
    { term: "LLMs" },
    { term: "large language model" },
    { term: "ChatGPT" },
    { term: "GPT" },
    { term: "OpenAI" },
    { term: "Anthropic" },
    { term: "Claude" },
    { term: "Gemini" },
    { term: "Copilot" },
    { term: "Midjourney" },
    { term: "Perplexity" },
    { term: "DeepSeek" },
    { term: "Astra", caseSensitive: true }, // GPT-6.3 Astra; "AstraZeneca" doesn't match
    { term: "agentic" },
    { term: "AI agent" },
    { term: "AI agents" },
    { term: "prompt engineering" },
    { term: "vibe coding" },
    { term: "AGI" },
    { term: "neural network" },
    // Português
    { term: "inteligência artificial" },
    { term: "IA", caseSensitive: true },
    // Español
    { term: "inteligencia artificial" },
    // Deutsch
    { term: "künstliche Intelligenz" },
    { term: "KI", caseSensitive: true }
  ],

  // perHit: the weight counts for every match, up to maxHits.
  AI_STYLE_SIGNALS: [
    { id: "here-is-the-thing", label: "“Here’s the thing” opener", pattern: /here['’]?s the (thing|kicker|truth|catch)/i, weight: 10 },
    { id: "sink-in", label: "“Let that sink in”", pattern: /let that sink in/i, weight: 12 },
    { id: "not-x-its-y", label: "“It’s not X, it’s Y” pattern", pattern: /\b(it['’]?s|this is|that['’]?s) not (just )?(about )?[^.!?\n]{2,40}[.,;—–-]\s*(it['’]?s|this is|that['’]?s)\b/i, weight: 12 },
    { id: "isnt-x-its-y", label: "“It isn’t X. It’s Y” pattern", pattern: /\bisn['’]?t (just )?[^.!?\n]{2,40}\.\s*it['’]?s\b/i, weight: 10 },
    { id: "game-changer", label: "“Game-changer” hype", pattern: /game[- ]?changer|changes everything|paradigm shift/i, weight: 8 },
    { id: "delve", label: "Typical chatbot words (delve, tapestry…)", pattern: /\bdelv(e|ing)\b|\btapestry\b|\btestament to\b|\bnavigat(e|ing) the (complex|ever)/i, weight: 10 },
    { id: "fast-paced", label: "“In today’s fast-paced world”", pattern: /in today['’]?s (fast[- ]paced|rapidly|ever[- ]changing|digital)/i, weight: 12 },
    { id: "unlock-leverage", label: "Buzzwords (unlock, leverage, elevate…)", pattern: /\b(unlock|unleash|supercharge|elevate|leverage)\b/i, weight: 4, perHit: true, maxHits: 3 },
    { id: "engagement-bait", label: "Ends by asking for comments", pattern: /\b(agree\?|thoughts\?|what do you think\?|drop a comment|comment below)\s*$/im, weight: 8 },
    { id: "repost", label: "“Repost / follow for more”", pattern: /♻️|repost (this|if)|follow me for more|follow for more/i, weight: 8 },
    { id: "most-people", label: "“Most people don’t realize” hook", pattern: /most people (don['’]?t|never|think)|nobody talks about|no one is talking about/i, weight: 8 },
    { id: "learned-list", label: "“Here’s what I learned” list", pattern: /here['’]?s what i learned|(\d+) (lessons|things|ways|tips|mistakes) (i|that|to|you)/i, weight: 6 },
    { id: "emoji-bullets", label: "Emoji bullet list", pattern: /^\s*(✅|👉|🔥|💡|🚀|📌|🎯|⚡|✨|🔑|📈|➡️|→)/gmu, weight: 3, perHit: true, maxHits: 6 },
    { id: "em-dash", label: "Lots of em dashes (—)", pattern: /—/g, weight: 3, perHit: true, maxHits: 5 },
    { id: "pointing-down", label: "“👇” call to action", pattern: /👇/, weight: 6 },
    { id: "the-result", label: "“The result?” reveal", pattern: /^\s*the (result|lesson|takeaway|bottom line)\??:?/im, weight: 6 }
  ],

  // scope: "text" (the post), "links" (URLs in the post), or "both".
  AI_TRACES: [
    { id: "ai-link", kind: "proof", scope: "both", label: "Link copied out of an AI chat (utm_source=chatgpt.com or similar)",
      pattern: /utm_source=(chatgpt\.com|chatgpt|openai|perplexity(\.ai)?|copilot(\.com|\.microsoft\.com)?|claude\.ai|gemini(\.google\.com)?)/i },
    { id: "citation-leftover", kind: "proof", scope: "text", label: "Leftover chatbot citation marks",
      pattern: /【[^】]{0,40}†[^】]{0,40}】|\bturn\d+(search|news|view|fetch)\d+\b|contentReference\[oaicite|oai_citation|\[\d+\]\(https?:\/\/[^)]*chatgpt/i },
    { id: "assistant-voice", kind: "proof", scope: "text", label: "The chatbot’s own words were left in (“Certainly! Here’s…”)",
      pattern: /as an ai (language )?model|i hope this helps!?|certainly! here['’]?s|sure! here['’]?s (a|an|the|your)|here['’]?s a (revised|polished|refined|more engaging|linkedin)[^.\n]{0,20}(version|post)|feel free to (adjust|tweak|customi[sz]e)|\[(your name|insert [^\]]{1,30}|company name|name)\]/i },
    { id: "markdown-leftover", kind: "hint", scope: "text", label: "Leftover formatting symbols (** or ###)",
      pattern: /\*\*[^*\n]{2,80}\*\*|^#{2,4} \S/m }
    // "invisible-chars" and "content-credentials" are checked in detect.js / content.js.
  ]
};

if (typeof module !== "undefined") module.exports = DEAI_SIGNALS;
