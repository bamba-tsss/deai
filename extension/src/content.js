// deai page script: finds posts in the LinkedIn feed and folds away the ones you don't want.
// Post text only leaves the page if YOU picked an AI provider, and then only to that provider.

(function () {
  var settings = null;
  var scanTimer = null;
  var seen = { posts: 0, noText: 0, checked: 0, hidden: 0, checking: 0, aiFailed: 0 };
  var AI_WAIT_MS = 20000; // after this, a post is decided by the rules even if the AI never answers
  var POST_SELECTOR = DEAI_SELECTORS.post.join(",");

  // ---------- reading a post ----------

  function collect(selector) {
    var posts = [];
    document.querySelectorAll(selector).forEach(function (el) {
      var outer = el.parentElement && el.parentElement.closest(selector);
      if (!outer && posts.indexOf(el) === -1) posts.push(el); // reshares: handle the outer post only
    });
    return posts;
  }

  // Last resort, when LinkedIn renamed everything: find the feed by its shape.
  // The feed is a list of many siblings that each hold a good chunk of text and
  // several buttons (like, comment, repost, send...). No class names needed.
  var feedList = null, feedListAt = 0;
  function looksLikePost(el) {
    if (el.nodeType !== 1 || el.classList.contains("deai-bar")) return false;
    if (el.dataset.deai) return true; // already handled (and maybe folded, so it has no visible text)
    var text = (el.innerText || "").length;
    return text > 60 && el.querySelectorAll("button, [role='button']").length >= 3;
  }
  function findFeedByShape() {
    // Remember the feed for a few seconds, then look again (the page may still be loading).
    if (feedList && document.contains(feedList) && Date.now() - feedListAt < 5000) return feedList;
    feedListAt = Date.now();
    var root = document.querySelector("main, [role='main']") || document.body;
    var best = null, bestScore = 2; // need at least 3 post-like children
    root.querySelectorAll("div, ul, section, ol").forEach(function (el) {
      if (el.children.length < 3 || el.children.length > 400) return;
      var n = 0;
      for (var i = 0; i < el.children.length; i++) if (looksLikePost(el.children[i])) n++;
      if (n > bestScore) { best = el; bestScore = n; }
    });
    feedList = best;
    return best;
  }

  var postMode = "selectors";
  function findPosts() {
    var posts = collect(POST_SELECTOR);
    postMode = "selectors";
    // Fallback when LinkedIn renamed things: generic "article" blocks inside the feed.
    if (!posts.length) { posts = collect(DEAI_SELECTORS.postFallback.join(",")); postMode = "fallback"; }
    if (!posts.length) {
      var list = findFeedByShape();
      postMode = "shape";
      if (list) posts = Array.prototype.filter.call(list.children, looksLikePost);
    }
    return posts;
  }

  // The post's own words: the biggest block of plain running text in it
  // (a block whose children are only inline bits like links, bold or emoji).
  var INLINE = /^(SPAN|A|B|STRONG|I|EM|BR|IMG|SMALL|MARK|U|S|CODE|ABBR|TIME|BDI|BDO|WBR)$/;
  function ownText(el) {
    var t = "";
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 3) t += n.textContent;
      else if (n.nodeType === 1 && n.tagName !== "BUTTON" && n.getAttribute("role") !== "button") t += n.tagName === "BR" ? "\n" : (n.innerText || n.textContent || "");
    });
    return t;
  }
  // Walk up from a paragraph to the whole post text: keep going while the parent is
  // still "just text" (no profile photo, no media, no row of action buttons).
  function grow(el, post) {
    while (el.parentElement && el.parentElement !== post) {
      var up = el.parentElement;
      if (up.querySelector("img, video, canvas, iframe, picture")) break;
      if (up.querySelectorAll("button, [role='button']").length > 2) break;
      if ((up.innerText || "").length > 4000) break;
      el = up;
    }
    return el;
  }
  function textOf(el) {
    var t = "";
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { t += n.textContent; return; }
      if (n.nodeType !== 1 || n.tagName === "BUTTON" || n.getAttribute("role") === "button") return;
      if (n.tagName === "BR") { t += "\n"; return; }
      var block = /^(DIV|P|LI|UL|OL|SECTION|ARTICLE|H\d)$/.test(n.tagName);
      t += (block ? "\n" : "") + textOf(n) + (block ? "\n" : "");
    });
    return t;
  }
  function biggestTextBlock(post) {
    var best = "", bestEl = null;
    post.querySelectorAll("div, p, span").forEach(function (el) {
      if (el.closest(".deai-bar") || el.closest("button, [role='button'], a")) return;
      // Inline bits only. A "…more" button inside the text is fine (LinkedIn puts it there);
      // its own words are left out below.
      for (var i = 0; i < el.children.length; i++) {
        var c = el.children[i];
        if (!INLINE.test(c.tagName) && c.tagName !== "BUTTON" && c.getAttribute("role") !== "button") return;
      }
      var t = ownText(el).trim();
      if (t.length > best.length) { best = t; bestEl = el; }
    });
    if (!bestEl) return best;
    var whole = textOf(grow(bestEl, post)).replace(/\n{3,}/g, "\n\n").trim();
    return whole.length > best.length ? whole : best;
  }

  function postText(post) {
    var parts = [];
    DEAI_SELECTORS.text.forEach(function (sel) {
      post.querySelectorAll(sel).forEach(function (el) {
        var t = (el.innerText || el.textContent || "").trim();
        if (t && parts.indexOf(t) === -1) parts.push(t);
      });
    });
    // Fallback when LinkedIn renamed things: the longest block of written text in the post.
    if (!parts.length) {
      var best = "";
      post.querySelectorAll(DEAI_SELECTORS.textFallback.join(",")).forEach(function (el) {
        var t = (el.innerText || "").trim();
        if (t.length > best.length) best = t;
      });
      var whole = biggestTextBlock(post);
      if (whole.length > best.length) best = whole;
      if (best) parts.push(best);
    }
    return parts.join("\n\n").replace(/…\s*(see more|more|mais|ver más|mehr)\s*$/i, "").trim();
  }

  function postLinks(post) {
    return Array.prototype.map.call(post.querySelectorAll("a[href]"), function (a) { return a.href; })
      .filter(function (h) { return !/^https:\/\/www\.linkedin\.com\/(in|company|feed|school|groups)\//.test(h); });
  }

  function has(post, list) {
    return list.some(function (sel) { try { return post.querySelector(sel); } catch (e) { return false; } });
  }

  function authorOf(post) {
    for (var i = 0; i < DEAI_SELECTORS.author.length; i++) {
      var el = post.querySelector(DEAI_SELECTORS.author[i]);
      if (el && el.innerText.trim()) return el.innerText.trim().split("\n")[0];
    }
    // Fallback: the person behind the big profile photo (the small one in
    // "Followed by…" / "…likes this" belongs to someone else).
    var links = post.querySelectorAll("a[href*='/in/'], a[href*='/company/']");
    for (var j = 0; j < links.length; j++) {
      var img = links[j].querySelector("img");
      if (!img || img.getBoundingClientRect().width < 40) continue;
      var href = links[j].getAttribute("href").split("?")[0];
      for (var k = 0; k < links.length; k++) {
        if (links[k].getAttribute("href").split("?")[0] !== href) continue;
        var name = (links[k].innerText || "").trim().split("\n")[0];
        if (name && name.length < 70) { post._deaiCompany = href.indexOf("/company/") !== -1; return name; }
      }
    }
    return "";
  }

  function isAllowed(name) {
    var n = name.toLowerCase();
    return n && settings.allowAuthors.some(function (a) { return a && n.indexOf(a.toLowerCase()) !== -1; });
  }

  // ---------- deciding ----------

  function check(text, post) {
    var topic = DeaiDetect.topicScore(text, { extraTerms: settings.extraTerms, mutedTerms: settings.mutedTerms });
    var written = DeaiDetect.aiWrittenScore(text);
    var tr = DeaiDetect.traces(text, { links: postLinks(post), contentCredentials: has(post, DEAI_SELECTORS.contentCredentials) });
    var local = {
      topic: topic.score, written: written.score, proof: tr.proof, hints: tr.hints,
      terms: topic.terms, signals: written.signals, by: "rules"
    };
    if (settings.provider === "none") return Promise.resolve(local);
    // Rules first: if they already catch the post, hide it now. No waiting, no cost.
    // The AI is only asked about the posts the rules would let through.
    if (deaiDecide(local, settings).length) return Promise.resolve(local);

    var timeout = new Promise(function (resolve) { setTimeout(function () { resolve(null); }, AI_WAIT_MS); });
    var ai = chrome.runtime.sendMessage({ type: "classify", text: text }).catch(function () { return null; });
    return Promise.race([ai, timeout]).then(function (res) {
      if (!res || res.error) { seen.aiFailed++; return local; } // AI unavailable or slow: use the rules for this post
      return Object.assign({}, local, { topic: res.topic, written: res.written, by: "ai" });
    });
  }

  // ---------- the bar that replaces a hidden post ----------

  var REASON_LABEL = { topic: "About AI", writing: "Reads like AI", trace: "AI trace found" };

  function whyLines(why, v) {
    var lines = [];
    if (why.indexOf("trace") !== -1) v.proof.forEach(function (p) { lines.push(p.label); });
    if (why.indexOf("topic") !== -1) {
      lines.push(v.by === "ai" || !v.terms.length
        ? "Mostly about AI (" + v.topic + "/100)"
        : "Talks about " + v.terms.slice(0, 4).join(", "));
    }
    if (why.indexOf("writing") !== -1) {
      if (v.by === "ai") lines.push(v.written + "% likely written by AI");
      else v.signals.slice(0, 3).forEach(function (s) { lines.push(s.label); });
      v.hints.forEach(function (h) { lines.push(h.label); });
    }
    return lines;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function hide(post, why, v) {
    post.dataset.deai = "hidden";
    chrome.runtime.sendMessage({ type: "countHidden" });

    if (settings.display === "remove") {
      post.classList.add("deai-gone");
      return;
    }

    var author = authorOf(post);
    var bar = el("div", "deai-bar");
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Post hidden by deai");

    var row = el("div", "deai-row");
    var mark = el("span", "deai-mark");
    mark.setAttribute("aria-hidden", "true");
    var label = el("span", "deai-label");
    label.appendChild(el("span", "deai-state", "Hidden"));
    why.forEach(function (r) { label.appendChild(el("span", "deai-chip deai-chip--" + r, REASON_LABEL[r])); });

    var whyBtn = el("button", "deai-btn deai-btn--quiet", "Why?");
    whyBtn.type = "button";
    whyBtn.setAttribute("aria-expanded", "false");
    var showBtn = el("button", "deai-btn", "Show post");
    showBtn.type = "button";

    var panel = el("div", "deai-panel");
    panel.hidden = true;
    var panelId = "deai-why-" + Math.random().toString(36).slice(2, 8);
    panel.id = panelId;
    whyBtn.setAttribute("aria-controls", panelId);
    var list = el("ul", "deai-reasons");
    whyLines(why, v).forEach(function (line) { list.appendChild(el("li", null, line)); });
    panel.appendChild(list);
    var foot = el("div", "deai-panel-foot");
    foot.appendChild(el("span", "deai-by", v.by === "ai" ? "Caught by smart check (an AI, yes)" : "Caught by basic rules, no AI involved"));
    if (author) {
      var allow = el("button", "deai-btn deai-btn--quiet", "Never hide " + (post._deaiCompany ? author : author.split(" ")[0]));
      allow.type = "button";
      allow.title = "Always show posts from " + author;
      allow._deaiClick = (function () {
        var list = settings.allowAuthors.concat([author]);
        chrome.storage.sync.set({ allowAuthors: list }); // the feed refreshes itself when settings change
      });
      foot.appendChild(allow);
    }
    panel.appendChild(foot);

    whyBtn._deaiClick = (function () {
      var open = panel.hidden;
      panel.hidden = !open;
      whyBtn.setAttribute("aria-expanded", String(open));
    });

    showBtn._deaiClick = (function () {
      var revealing = !bar.classList.contains("deai-bar--revealed");
      bar.classList.toggle("deai-bar--revealed", revealing);
      post.classList.toggle("deai-folded", !revealing);
      showBtn.textContent = revealing ? "Hide again" : "Show post";
      label.firstChild.textContent = revealing ? "Shown" : "Hidden";
      if (revealing) { panel.hidden = true; whyBtn.setAttribute("aria-expanded", "false"); }
    });

    row.appendChild(mark);
    row.appendChild(label);
    row.appendChild(whyBtn);
    row.appendChild(showBtn);
    bar.appendChild(row);
    bar.appendChild(panel);

    post.classList.add("deai-folded");
    post.parentNode.insertBefore(bar, post);
    post._deaiBar = bar;
  }

  function resetAll() {
    document.querySelectorAll("[data-deai]").forEach(function (post) {
      post.classList.remove("deai-folded", "deai-gone");
      if (post._deaiBar) post._deaiBar.remove();
      delete post.dataset.deai;
    });
    chrome.runtime.sendMessage({ type: "resetCount" });
  }

  function handle(post) {
    if (post.dataset.deai) return;
    var text = postText(post);
    if (text.length < 15) { post.dataset.deaiNoText = "1"; return; } // not loaded yet, or image-only: try again later
    delete post.dataset.deaiNoText;
    if (isAllowed(authorOf(post))) { post.dataset.deai = "allowed"; return; }
    post.dataset.deai = "checking";

    check(text, post).then(function (v) {
      if (post.dataset.deai !== "checking") return; // settings changed meanwhile
      var why = deaiDecide(v, settings);
      if (why.length) hide(post, why, v);
      else post.dataset.deai = "kept";
    });
  }

  function scan() {
    if (!settings || !settings.enabled) return;
    var posts = findPosts();
    posts.forEach(handle);
    seen.posts = posts.length;
    seen.noText = posts.filter(function (p) { return p.dataset.deaiNoText; }).length;
    seen.checked = posts.filter(function (p) { return p.dataset.deai && p.dataset.deai !== "checking"; }).length;
    seen.hidden = posts.filter(function (p) { return p.dataset.deai === "hidden"; }).length;
    seen.checking = posts.filter(function (p) { return p.dataset.deai === "checking"; }).length;
  }

  // ---------- "is it working?" (asked by the popup) ----------

  function selectorHits() {
    var hits = {};
    ["post", "postFallback", "text", "textFallback"].forEach(function (group) {
      DEAI_SELECTORS[group].forEach(function (sel) {
        try { hits[group + "  " + sel] = document.querySelectorAll(sel).length; } catch (e) { hits[group + "  " + sel] = "bad selector"; }
      });
    });
    return hits;
  }

  // A map of the page's structure with every bit of text, name and number removed,
  // so people can report a broken layout without sharing anyone's posts.
  function anon(v) { return String(v).replace(/\d+/g, "#").slice(0, 60); }
  function skeleton(el, depth, budget, lines) {
    if (!el || depth > 14 || budget.n <= 0) return;
    budget.n--;
    var a = [];
    if (typeof el.className === "string" && el.className.trim()) a.push('class="' + el.className.trim().split(/\s+/).slice(0, 5).join(" ") + '"');
    Array.prototype.forEach.call(el.attributes, function (at) {
      if (/^(data-deai|class|style|href|src|srcset|alt|title)$/.test(at.name)) return;
      if (/^(data-[\w-]+|role|dir|id|type)$/.test(at.name)) a.push(at.name + '="' + anon(at.value) + '"');
      else if (/^aria-label$/.test(at.name)) a.push('aria-label="…"');
    });
    var textLen = Array.prototype.reduce.call(el.childNodes, function (n, c) { return n + (c.nodeType === 3 ? c.textContent.trim().length : 0); }, 0);
    lines.push(new Array(depth + 1).join("  ") + "<" + el.tagName.toLowerCase() + (a.length ? " " + a.join(" ") : "") + ">" + (textLen ? "  [" + textLen + " chars of text]" : ""));
    Array.prototype.slice.call(el.children, 0, 8).forEach(function (c) { skeleton(c, depth + 1, budget, lines); });
  }

  // Layout facts for scroll and spacing bugs: sizes and shapes only, never text.
  function describe(el) {
    if (!el || el.nodeType !== 1) return "(none)";
    var cs = getComputedStyle(el), cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).slice(0, 4).join(".") : "";
    return "<" + el.tagName.toLowerCase() + (cls ? "." + anon(cls) : "") + "> display:" + cs.display + " position:" + cs.position +
      " height:" + Math.round(el.getBoundingClientRect().height) + (el.dataset.deai ? " deai:" + el.dataset.deai : "") +
      (el.classList.contains("deai-bar") ? " (deai bar)" : "");
  }
  function layoutFacts(posts) {
    var out = [], se = document.scrollingElement || document.documentElement;
    out.push("page: scrollHeight " + se.scrollHeight + " · window " + innerHeight + " · scrolled " + Math.round(se.scrollTop));
    var scrollers = [];
    document.querySelectorAll("body *").forEach(function (el) {
      if (scrollers.length >= 5 || el.scrollHeight <= el.clientHeight + 50) return;
      var oy = getComputedStyle(el).overflowY;
      if (oy === "auto" || oy === "scroll") scrollers.push(el);
    });
    out.push("inner scroll areas: " + (scrollers.length ? "" : "none"));
    scrollers.forEach(function (el) { out.push("  " + describe(el) + " · scrollHeight " + el.scrollHeight + " · clientHeight " + el.clientHeight + " · scrolled " + Math.round(el.scrollTop)); });
    var last = posts[posts.length - 1];
    if (!last) return out.join("\n");
    var list = last.parentElement;
    out.push("post list: " + describe(list) + " · " + (list ? list.children.length : 0) + " children");
    out.push("post list's parent: " + describe(list && list.parentElement));
    out.push("last children of the post list:");
    if (list) Array.prototype.slice.call(list.children, -8).forEach(function (c) { out.push("  " + describe(c) + " · first child: " + describe(c.firstElementChild)); });
    out.push("after the post list:");
    var n = list && list.nextElementSibling, k = 0;
    while (n && k++ < 4) { out.push("  " + describe(n)); n = n.nextElementSibling; }
    var up = list && list.parentElement && list.parentElement.nextElementSibling; k = 0;
    while (up && k++ < 3) { out.push("  (one level up) " + describe(up)); up = up.nextElementSibling; }
    return out.join("\n");
  }

  function report() {
    var posts = findPosts();
    var root = posts[0] || document.querySelector("main, [role='main']") || document.body;
    var lines = [];
    skeleton(root, 0, { n: 450 }, lines);
    var hits = selectorHits();
    return [
      "deai report " + chrome.runtime.getManifest().version + " · " + location.pathname.replace(/\d+/g, "#"),
      "posts found: " + seen.posts + " (by " + postMode + ") · waiting for AI: " + seen.checking + " · AI failed: " + seen.aiFailed + " · AI: " + (settings ? settings.provider : "?") + " · without readable text: " + seen.noText + " · checked: " + seen.checked + " · hidden: " + seen.hidden,
      "",
      "selector matches:",
      Object.keys(hits).map(function (k) { return "  " + hits[k] + "  " + k; }).join("\n"),
      "",
      "layout:",
      layoutFacts(posts),
      "",
      "page structure (" + (posts[0] ? "first post" : "main area, no post found") + "; no text, names or numbers):",
      lines.join("\n")
    ].join("\n");
  }

  chrome.runtime.onMessage.addListener(function (msg, sender, reply) {
    if (msg.type === "pageStatus") {
      scan();
      reply({ enabled: !!(settings && settings.enabled), posts: seen.posts, noText: seen.noText, checked: seen.checked,
              hidden: seen.hidden, checking: seen.checking, aiFailed: seen.aiFailed });
    }
    if (msg.type === "pageReport") reply({ text: report() });
  });

  // deai's own buttons listen at the very top of the page, before LinkedIn does.
  // LinkedIn catches clicks inside a post (to open it) and can stop them before
  // they reach a button in there; this way "Show post", "Why?" and "Never hide"
  // always work, and LinkedIn never sees clicks that were meant for deai.
  function ownButton(e) {
    var b = e.target && e.target.closest && e.target.closest(".deai-bar button");
    return b && b._deaiClick ? b : null;
  }
  ["pointerdown", "mousedown", "pointerup", "mouseup"].forEach(function (type) {
    window.addEventListener(type, function (e) { if (ownButton(e)) e.stopPropagation(); }, true);
  });
  window.addEventListener("click", function (e) {
    var b = ownButton(e);
    if (!b) return;
    e.stopPropagation();
    e.preventDefault();
    b._deaiClick();
  }, true);

  // ---------- start ----------

  deaiLoadSettings().then(function (s) {
    settings = s;
    chrome.runtime.sendMessage({ type: "resetCount" });
    scan();
    // LinkedIn's page never sits still (videos, counters, infinite scroll), so don't wait
    // for quiet: check at most every 300ms while things change, and every 2s regardless.
    new MutationObserver(function () {
      if (scanTimer) return;
      scanTimer = setTimeout(function () { scanTimer = null; scan(); }, 300);
    }).observe(document.body, { childList: true, subtree: true });
    setInterval(scan, 2000);
  });

  chrome.storage.onChanged.addListener(function (changes, area) {
    if (area !== "sync") return;
    deaiLoadSettings().then(function (s) {
      settings = s;
      resetAll();
      scan();
    });
  });
})();
