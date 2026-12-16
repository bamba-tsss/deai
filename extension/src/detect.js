// deai local detection: no network, no key. Runs in the browser and in Node (for tests).
//
// topicScore(text)      0-100: how much the post is ABOUT AI.
// aiWrittenScore(text)  0-100: how much it reads like untouched AI output.
// traces(text, extra)   marks AI tools leave behind (proof and hints).

var DeaiDetect = (function () {
  var signals = (typeof DEAI_SIGNALS !== "undefined") ? DEAI_SIGNALS : require("./signals.js");

  function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // Unicode-aware whole word: not touching another letter or digit.
  function termRegex(term, caseSensitive) {
    return new RegExp("(?<![\\p{L}\\p{N}])" + escapeRegex(term) + "(?![\\p{L}\\p{N}])", caseSensitive ? "gu" : "giu");
  }

  var builtIn = null;
  function termList(extra, muted) {
    if (!builtIn) builtIn = signals.AI_TOPIC_TERMS.map(function (t) { return { term: t.term, re: termRegex(t.term, t.caseSensitive) }; });
    var mutedLc = (muted || []).map(function (t) { return t.toLowerCase(); });
    var extras = (extra || []).filter(Boolean).map(function (t) { return { term: t, re: termRegex(t, false) }; });
    return builtIn.concat(extras).filter(function (t) { return mutedLc.indexOf(t.term.toLowerCase()) === -1; });
  }

  function wordCount(text) { return text.split(/\s+/).filter(Boolean).length; }

  // ---------- about AI ----------

  function topicScore(text, options) {
    options = options || {};
    text = text.replace(/\S*(?:https?:\/\/|www\.|\.[a-z]{2,}\/)\S*/gi, " "); // links are not the topic
    var found = [];
    var occurrences = 0;
    var inOpening = false;
    var opening = text.slice(0, 160);

    termList(options.extraTerms, options.mutedTerms).forEach(function (t) {
      t.re.lastIndex = 0;
      var n = (text.match(t.re) || []).length;
      if (!n) return;
      found.push(t.term);
      occurrences += n;
      t.re.lastIndex = 0;
      if (t.re.test(opening)) inOpening = true;
      t.re.lastIndex = 0;
    });

    if (!found.length) return { score: 0, terms: [] };

    var words = Math.max(wordCount(text), 1);
    var density = occurrences / words * 100;          // mentions per 100 words
    var score = 20;                                    // any mention at all
    if (inOpening) score += 25;                        // it's in the hook
    score += Math.min(found.length - 1, 2) * 15;       // several different AI words
    score += Math.min(density * 5, 30);                // keeps coming back to it
    return { score: Math.round(Math.min(100, score)), terms: found };
  }

  // ---------- written by AI ----------

  function aiWrittenScore(text) {
    var score = 0;
    var found = [];

    signals.AI_STYLE_SIGNALS.forEach(function (s) {
      var hits;
      if (s.perHit) {
        var flags = s.pattern.flags.indexOf("g") === -1 ? s.pattern.flags + "g" : s.pattern.flags;
        hits = Math.min((text.match(new RegExp(s.pattern.source, flags)) || []).length, s.maxHits || 99);
      } else {
        hits = s.pattern.test(text) ? 1 : 0;
      }
      if (hits > 0) {
        score += s.weight * hits;
        found.push({ id: s.id, label: s.label, hits: hits, weight: s.weight * hits });
      }
    });

    // Shape: many one-sentence lines ("broetry").
    var lines = text.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (lines.length >= 6) {
      var shortLines = lines.filter(function (l) { return l.length < 90; }).length;
      if (shortLines / lines.length > 0.75) {
        score += 12;
        found.push({ id: "short-lines", label: "One-sentence-per-line layout", hits: 1, weight: 12 });
      }
    }

    var words = wordCount(text);
    if (words < 40) score = score * 0.5; // short posts give too little evidence

    found.sort(function (a, b) { return b.weight - a.weight; });
    return { score: Math.round(Math.max(0, Math.min(100, score))), signals: found, words: words };
  }

  // ---------- traces left by AI tools ----------

  // Zero-width characters, and narrow no-break spaces outside French punctuation spacing.
  function invisibleCharCount(text) {
    var zeroWidth = (text.match(/[​‌‍⁠﻿]/g) || []).length;
    var narrow = (text.match(/ (?![;:!?»%€$])/g) || []).length
               - (text.match(/« /g) || []).length;
    return zeroWidth + Math.max(0, narrow);
  }

  function traces(text, extra) {
    extra = extra || {};
    var links = (extra.links || []).map(function (u) {
      try { return decodeURIComponent(u); } catch (e) { return u; }
    }).join("\n");
    var proof = [];
    var hints = [];

    signals.AI_TRACES.forEach(function (t) {
      var haystack = t.scope === "links" ? links : t.scope === "both" ? text + "\n" + links : text;
      if (t.pattern.test(haystack)) (t.kind === "proof" ? proof : hints).push({ id: t.id, label: t.label });
    });

    if (invisibleCharCount(text) > 0) {
      hints.push({ id: "invisible-chars", label: "Invisible characters that some AI tools leave in text" });
    }
    if (extra.contentCredentials) {
      hints.push({ id: "content-credentials", label: "Image carries a Content Credentials label, often added by AI image tools" });
    }
    return { proof: proof, hints: hints };
  }

  return { topicScore: topicScore, aiWrittenScore: aiWrittenScore, traces: traces, invisibleCharCount: invisibleCharCount };
})();

if (typeof module !== "undefined") module.exports = DeaiDetect;
