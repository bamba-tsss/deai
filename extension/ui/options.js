function $(id) { return document.getElementById(id); }

function save(patch) {
  return chrome.storage.sync.set(patch).then(function () { deaiToast("Saved"); });
}

Promise.all([deaiLoadSettings(), chrome.storage.local.get({ lastError: null })]).then(function (r) {
  var s = r[0], lastError = r[1].lastError;

  // ---------- filters ----------
  $("enabled").checked = s.enabled;
  $("enabledLabel").textContent = s.enabled ? "On" : "Paused";
  $("enabled").addEventListener("change", function () {
    $("enabledLabel").textContent = this.checked ? "On" : "Paused";
    save({ enabled: this.checked });
  });
  $("filters").appendChild(deaiFilters(s, { onChange: save }));

  // ---------- engine ----------
  function renderEngine(showConnect) {
    var box = $("engine");
    box.innerHTML = "";
    var p = DEAI_PROVIDERS[s.provider];

    if (s.provider !== "none" && !showConnect) {
      var card = h("div", { class: "engine-card" }, [
        h("span", { class: "engine-card-dot" + (lastError && lastError.code ? " is-error" : "") }),
        h("div", null, [
          h("b", { text: "Smart check with " + p.name }),
          h("p", { class: "small muted", text: deaiModelLabel(s) + " · " + p.cost })
        ]),
        h("div", { class: "row" }, [
          h("button", { class: "btn btn--ghost", type: "button", text: "Change", onclick: function () { renderEngine(true); } }),
          h("button", { class: "btn btn--text", type: "button", text: "Turn off", onclick: function () {
            s.provider = "none";
            Promise.all([chrome.storage.sync.set({ provider: "none", model: "" }), chrome.storage.local.set({ apiKey: "", lastError: null })])
              .then(function () { lastError = null; deaiToast("Smart check off, key deleted. Back to artisanal rules."); renderEngine(false); });
          } })
        ])
      ]);
      box.appendChild(card);
      if (lastError && lastError.code) {
        box.appendChild(deaiStatus("error", DEAI_ERRORS[lastError.code] || DEAI_ERRORS.unknown, deaiErrorAction(lastError.code, s.provider)));
      }
      return;
    }

    if (s.provider === "none") {
      box.appendChild(h("div", { class: "engine-card" }, [
        h("span", { class: "engine-card-dot is-basic" }),
        h("div", null, [
          h("b", { text: "Basic check" }),
          h("p", { class: "small muted", text: "Free, private, plain rules. Catches the obvious ones. Connect an AI below for fewer mistakes (yes, we see the irony)." })
        ])
      ]));
    }
    box.appendChild(deaiConnect({
      provider: s.provider, model: s.model,
      secondary: s.provider !== "none" ? h("button", { class: "btn btn--text", type: "button", text: "Cancel", onclick: function () { renderEngine(false); } }) : null,
      onConnected: function (id, info) {
        var busy = info && info.busy;
        if (busy) deaiToast("Saved. The AI is overloaded right now; deai keeps trying.");
        // Leave the message on screen long enough to read before showing the summary card.
        deaiLoadSettings().then(function (fresh) { s = fresh; lastError = null; setTimeout(function () { renderEngine(false); }, busy ? 6000 : 1200); });
      }
    }));
  }
  renderEngine(false);

  // ---------- words and people ----------
  $("extraTerms").appendChild(deaiChips(s.extraTerms, function (v) { save({ extraTerms: v }); }, "e.g. Sora, Notion AI", "Extra AI words"));
  $("mutedTerms").appendChild(deaiChips(s.mutedTerms, function (v) { save({ mutedTerms: v }); }, "e.g. Claude", "Words to ignore"));
  $("allowAuthors").appendChild(deaiChips(s.allowAuthors, function (v) { save({ allowAuthors: v }); }, "Type a name", "People never hidden"));
  $("builtIn").textContent = DEAI_SIGNALS.AI_TOPIC_TERMS.map(function (t) { return t.term; }).join(", ");

  // ---------- display ----------
  document.querySelector("input[name=display][value=" + s.display + "]").checked = true;
  document.querySelectorAll("input[name=display]").forEach(function (el) {
    el.addEventListener("change", function () { save({ display: el.value }); });
  });

  $("version").textContent = chrome.runtime.getManifest ? chrome.runtime.getManifest().version : "";
  if (location.hash === "#smart") $("smart").scrollIntoView();
});
