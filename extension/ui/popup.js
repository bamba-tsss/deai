function $(id) { return document.getElementById(id); }

Promise.all([
  deaiLoadSettings(),
  chrome.storage.local.get({ stats: null, lastError: null })
]).then(function (r) {
  var s = r[0], local = r[1];
  var today = new Date().toISOString().slice(0, 10);
  var hiddenToday = local.stats && local.stats.day === today ? local.stats.hidden : 0;

  // On / off
  function paintEnabled(on) {
    document.body.classList.toggle("is-off", !on);
    $("count").textContent = !on
      ? "Paused. The thought leaders are back."
      : hiddenToday === 0 ? "Nothing hidden yet today. Suspiciously human."
      : hiddenToday === 1 ? "1 post hidden today. One fewer carousel."
      : hiddenToday + " posts hidden today. You’re welcome.";
  }
  $("enabled").checked = s.enabled;
  paintEnabled(s.enabled);
  $("enabled").addEventListener("change", function () {
    chrome.storage.sync.set({ enabled: this.checked });
    paintEnabled(this.checked);
  });

  // The two dials, saved as soon as they change (the feed updates live).
  $("filters").appendChild(deaiFilters(s, {
    onChange: function (patch) { chrome.storage.sync.set(patch); deaiToast("Feed updated"); }
  }));

  // What deai sees on the open tab. This is the "is it working?" answer.
  pageStatus();

  // Which engine is checking posts.
  var engine = $("engine");
  if (s.provider === "none") {
    engine.appendChild(h("span", { class: "engine-dot" }));
    engine.appendChild(h("span", null, [
      h("b", { text: "Basic check" }), " · free",
      h("br"),
      h("a", { href: "welcome.html#smart", target: "_blank", text: "Fight AI with AI" })
    ]));
  } else if (local.lastError && local.lastError.code) {
    engine.classList.add("engine--error");
    engine.appendChild(h("span", { class: "engine-dot" }));
    engine.appendChild(h("span", null, [
      h("b", { text: "Smart check paused" }),
      h("br"),
      h("a", { href: "options.html#smart", target: "_blank", text: (DEAI_ERRORS[local.lastError.code] || DEAI_ERRORS.unknown).split(".")[0] + ". Fix it" })
    ]));
  } else {
    engine.classList.add("engine--on");
    engine.appendChild(h("span", { class: "engine-dot" }));
    engine.appendChild(h("span", null, [h("b", { text: "Smart check" }), h("br"), deaiModelLabel(s)]));
  }
});

function pageStatus() {
  var box = document.getElementById("page");
  function paint(tone, title, body, actions) {
    box.className = "page-status page-status--" + tone;
    box.replaceChildren(
      h("span", { class: "page-dot", "aria-hidden": "true" }),
      h("div", null, [h("b", { text: title }), body ? h("p", { class: "small", text: body }) : null, actions ? h("div", { class: "page-actions" }, actions) : null])
    );
  }
  chrome.tabs.query({ active: true, currentWindow: true }).then(function (tabs) {
    var tab = tabs[0];
    if (!tab || !/^https:\/\/www\.linkedin\.com\//.test(tab.url || "")) {
      paint("idle", "Not on LinkedIn. Lucky you.", "Open your feed and deai gets to work.", [
        h("a", { class: "btn btn--sm", href: "https://www.linkedin.com/feed/", target: "_blank", text: "Open LinkedIn" })
      ]);
      return;
    }
    chrome.tabs.sendMessage(tab.id, { type: "pageStatus" }).then(function (r) {
      if (!r) throw new Error("no answer");
      if (!r.enabled) { paint("idle", "Paused on this page"); return; }
      if (r.posts === 0) {
        paint("warn", "No posts found on this page",
          "If this is your feed, LinkedIn may have changed its layout. Copy a report (no post text or names in it) and share it in a GitHub issue.",
          [h("button", { class: "btn btn--sm", type: "button", text: "Copy report", onclick: function () { copyReport(tab.id, this); } })]);
        return;
      }
      if (r.checked === 0 && r.noText > 0) {
        paint("warn", r.posts + " posts found, but no text could be read",
          "LinkedIn may have changed its layout. Copy a report (no post text or names in it) and share it in a GitHub issue.",
          [h("button", { class: "btn btn--sm", type: "button", text: "Copy report", onclick: function () { copyReport(tab.id, this); } })]);
        return;
      }
      var line = r.checked + " posts checked · " + (r.hidden === 0 ? "all human so far" : r.hidden === 1 ? "1 folded away" : r.hidden + " folded away");
      if (r.checking) line += " · " + r.checking + " waiting for the AI";
      if (r.aiFailed) line += " · the AI didn’t answer " + r.aiFailed + "×, rules stepped in";
      paint(r.aiFailed ? "warn" : "ok", "Working on this page", line,
        [h("button", { class: "btn btn--text btn--sm", type: "button", text: "Copy report", onclick: function () { copyReport(tab.id, this); } })]);
    }).catch(function () {
      // deai was installed or updated after this tab opened, so it isn't running there yet.
      paint("warn", "Reload LinkedIn to start", "This tab was open before deai showed up. One reload and it’s on duty.", [
        h("button", { class: "btn btn--sm", type: "button", text: "Reload tab", onclick: function () { chrome.tabs.reload(tab.id); window.close(); } })
      ]);
    });
  });
}

function copyReport(tabId, button) {
  chrome.tabs.sendMessage(tabId, { type: "pageReport" }).then(function (r) {
    return navigator.clipboard.writeText(r.text);
  }).then(function () {
    button.textContent = "Copied";
    deaiToast("Report copied. No names, no posts, just the page’s skeleton.");
  }).catch(function () { deaiToast("Couldn't copy the report"); });
}
