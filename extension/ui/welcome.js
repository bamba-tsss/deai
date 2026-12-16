function $(sel) { return document.querySelector(sel); }

// Sample posts for the live preview. They run through the same rules as the real feed.
var SAMPLES = [
  { name: "Marta Reis", role: "Product designer", text:
    "After six years at the studio, today is my last day. I’ll miss the Friday lunches, the terrible coffee machine and the people who taught me to ask better questions. Next month I start somewhere new, but first two weeks of doing nothing at my parents’ place in Porto. Thank you all, really." },
  { name: "Joel Park", role: "Founder", text:
    "Most people don’t realize this.\n\nAI isn’t just a tool. It’s a teammate.\n\nHere’s what I learned after 30 days with AI agents:\n\n✅ They don’t sleep\n✅ They don’t complain\n✅ They scale infinitely\n\nThe result? A 10x team — without hiring.\n\nIn today’s fast-paced world, you leverage AI or get left behind.\n\nLet that sink in. Agree? 👇" },
  { name: "Priya Nair", role: "Engineering lead", text:
    "We tested three AI coding assistants on our ten-year-old codebase for a month. Honest results: one was genuinely useful for writing tests, two made a mess of our database migrations, and none of them understood our billing code. We’re keeping one for tests and going back to pairing for the rest. Notes in the comments if useful." },
  { name: "Sam Okafor", role: "Head of sales", text:
    "Consistency isn’t just a habit. It’s a superpower.\n\nHere’s what I learned after 10 years in sales:\n\n✅ Show up every day\n✅ Listen more than you talk\n✅ Follow up — always\n✅ Remember birthdays\n\nThe result? Trust — and trust compounds over every single quarter.\n\nMost people never figure this out. Agree? 👇\n♻️ Repost if this helped" },
  { name: "Lina Weber", role: "People partner", text:
    "Great long read on onboarding remote hires in their first ninety days, with a checklist we’re adapting for our own team this spring: example.com/remote-onboarding?utm_source=chatgpt.com" },
  { name: "Tom Ruiz", role: "Studio director", text:
    "Big week for us. We moved into the new space on Rua das Flores, hired two junior designers and shipped the clinic booking redesign. The team did the research by sitting in the waiting room for three days talking to patients. We tried an AI note-taker once but went back to paper notebooks. Thanks to everyone who carried furniture on Saturday." }
];

var STICKER = { topic: "sticker--lilac", writing: "sticker--butter", trace: "sticker--tomato" };
var REASON = { topic: "About AI", writing: "Reads like AI", trace: "AI trace" };
var settings = null;

function renderSamples() {
  var box = $("#samples");
  box.innerHTML = "";
  var hidden = 0;
  SAMPLES.forEach(function (p) {
    var v = {
      topic: DeaiDetect.topicScore(p.text).score,
      written: DeaiDetect.aiWrittenScore(p.text).score
    };
    var t = DeaiDetect.traces(p.text);
    v.proof = t.proof; v.hints = t.hints;
    var why = deaiDecide(v, settings);
    if (why.length) hidden++;
    var initials = p.name.split(" ").map(function (w) { return w[0]; }).join("");
    box.appendChild(h("article", { class: "sample" + (why.length ? " is-hidden" : "") }, [
      h("div", { class: "sample-head" }, [
        h("span", { class: "avatar", text: initials, "aria-hidden": "true" }),
        h("span", { class: "sample-who" }, [h("b", { text: p.name }), h("span", { text: p.role })]),
        why.length
          ? h("span", { class: "sample-tags" }, why.map(function (r) { return h("span", { class: "sticker " + STICKER[r], text: REASON[r] }); }))
          : h("span", { class: "sticker sticker--plain", text: "Shown" })
      ]),
      h("p", { class: "sample-text", text: p.text.replace(/\s*\n+\s*/g, " ") })
    ]));
  });
  $(".preview .eyebrow").textContent = "Preview · " + hidden + " of " + SAMPLES.length + " hidden";
}

// ---------- steps ----------

function go(n) {
  document.querySelectorAll(".step").forEach(function (s) { s.hidden = s.dataset.step !== String(n); });
  document.querySelectorAll(".progress li").forEach(function (li) {
    var k = +li.dataset.for;
    li.classList.toggle("is-current", k === n);
    li.classList.toggle("is-done", k < n);
    if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
  });
  var heading = document.querySelector(".step[data-step='" + n + "'] h1");
  if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  window.scrollTo({ top: 0 });
}
document.querySelectorAll("[data-go]").forEach(function (b) {
  b.addEventListener("click", function () { go(+b.dataset.go); });
});

// ---------- step 2: basic or smart ----------

function paintEngine() {
  var smart = $("input[name=engine][value=smart]").checked;
  $("#connect").hidden = !smart;
  $("#skip").hidden = !smart || settings.provider !== "none";
  $("#next2").disabled = smart && settings.provider === "none";
  $("#next2").title = $("#next2").disabled ? "Connect an AI first, or skip for now" : "";
}

deaiLoadSettings().then(function (s) {
  settings = s;

  $("#filters").appendChild(deaiFilters(s, {
    onChange: function (patch) {
      Object.assign(settings, patch);
      chrome.storage.sync.set(patch);
      renderSamples();
    }
  }));
  renderSamples();

  if (s.provider !== "none") $("input[name=engine][value=smart]").checked = true;
  $("#connect").appendChild(deaiConnect({
    provider: s.provider, model: s.model,
    onConnected: function (id) {
      settings.provider = id;
      paintEngine();
      $("#doneLede").textContent = "deai is now folding away the thought leadership, with " + DEAI_PROVIDERS[id].name + " doing the dirty reading. Set a robot to catch a robot.";
    }
  }));
  document.querySelectorAll("input[name=engine]").forEach(function (r) {
    r.addEventListener("change", function () {
      if (r.value === "basic" && r.checked) chrome.storage.sync.set({ provider: "none" }).then(function () { settings.provider = "none"; paintEngine(); });
      paintEngine();
    });
  });
  paintEngine();

  go(location.hash === "#smart" ? 2 : 1);
  if (location.hash === "#smart") { $("input[name=engine][value=smart]").checked = true; paintEngine(); }
});
