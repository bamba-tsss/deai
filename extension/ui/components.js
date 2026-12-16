// Shared building blocks for the popup, welcome and settings screens.
// Plain DOM, no framework. Needs ../src/settings.js loaded first.

function h(tag, attrs, children) {
  var el = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    var v = attrs[k];
    if (v === null || v === undefined || v === false) return;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
    else if (k === "html") el.innerHTML = v; // only ever used with our own static strings
    else el.setAttribute(k, v === true ? "" : v);
  });
  [].concat(children || []).forEach(function (c) {
    if (c === null || c === undefined || c === false) return;
    el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return el;
}

var deaiUid = 0;

// ---------- toast ----------

function deaiToast(message) {
  var t = document.querySelector(".toast") || document.body.appendChild(h("div", { class: "toast", role: "status", "aria-live": "polite" }));
  t.textContent = message;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(function () { t.classList.remove("show"); }, 1600);
}

// ---------- dial: a segmented control for one of the two tolerances ----------

function deaiDial(kind, value, onChange) {
  var def = DEAI_LEVELS[kind];
  var name = "dial-" + kind + "-" + (++deaiUid);
  var thumb = h("span", { class: "dial-thumb", "aria-hidden": "true" });
  var track = h("div", { class: "dial-track" }, [thumb]);
  var help = h("p", { class: "dial-help", "aria-live": "polite" });
  var fieldset = h("fieldset", { class: "dial" }, [h("legend", { text: def.question }), track, help]);

  thumb.style.width = "calc((100% - 6px) / " + def.order.length + ")";

  function paint(v) {
    var i = def.order.indexOf(v);
    thumb.style.transform = "translateX(" + (i * 100) + "%)";
    help.textContent = def[v].help;
  }

  def.order.forEach(function (key) {
    var id = name + "-" + key;
    var input = h("input", { type: "radio", name: name, id: id, value: key });
    input.checked = key === value;
    input.addEventListener("change", function () { paint(key); onChange(key); });
    track.appendChild(input);
    track.appendChild(h("label", { for: id, text: def[key].label }));
  });
  paint(value);

  fieldset.set = function (v) {
    var input = fieldset.querySelector("input[value='" + v + "']");
    if (input) { input.checked = true; paint(v); }
  };
  return fieldset;
}

// ---------- the filter controls (used everywhere) ----------

function deaiFilters(s, opts) {
  opts = opts || {};
  var save = opts.onChange || function (patch) { chrome.storage.sync.set(patch); };

  var traceBox = h("input", { type: "checkbox" });
  traceBox.checked = s.hideTraces;
  var traceRow = h("label", { class: "check" }, [
    traceBox,
    h("span", null, [
      h("b", { text: "Always hide posts caught red-handed" }),
      h("span", { class: "small muted", text: "A ChatGPT link, or “Certainly! Here’s a polished version…” left in. Busted, whatever the dial says." })
    ])
  ]);
  traceBox.addEventListener("change", function () { save({ hideTraces: traceBox.checked }); });

  function syncTraces(level) {
    traceRow.style.opacity = level === "any" ? 0.45 : 1;
    traceBox.disabled = level === "any";
  }

  var topic = deaiDial("topic", s.topicLevel, function (v) { save({ topicLevel: v }); });
  var writing = deaiDial("writing", s.writingLevel, function (v) { syncTraces(v); save({ writingLevel: v }); });
  syncTraces(s.writingLevel);

  return h("div", { class: "filters" }, [topic, writing, traceRow]);
}

// ---------- chips input (word lists, names) ----------

function deaiChips(values, onChange, placeholder, label) {
  values = values.slice();
  var input = h("input", { type: "text", placeholder: placeholder, "aria-label": label });
  var box = h("div", { class: "chips", onclick: function () { input.focus(); } });

  function render() {
    box.querySelectorAll(".chip").forEach(function (c) { c.remove(); });
    values.forEach(function (v, i) {
      box.insertBefore(h("span", { class: "chip" }, [
        v,
        h("button", { type: "button", "aria-label": "Remove " + v, text: "×", onclick: function (e) {
          e.stopPropagation(); values.splice(i, 1); render(); onChange(values.slice()); input.focus();
        } })
      ]), input);
    });
  }
  function add() {
    var parts = input.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    var added = parts.filter(function (p) { return values.indexOf(p) === -1; });
    input.value = "";
    if (!added.length) return;
    values = values.concat(added);
    render();
    onChange(values.slice());
  }
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); }
    else if (e.key === "Backspace" && !input.value && values.length) { values.pop(); render(); onChange(values.slice()); }
  });
  input.addEventListener("blur", add);
  box.appendChild(input);
  render();
  return box;
}

// ---------- status line ----------

function deaiStatus(kind, message, action) {
  return h("div", { class: "status status--" + kind, role: kind === "error" ? "alert" : "status" }, [
    h("span", null, [message, action ? " " : null, action || null])
  ]);
}

// The service's own words, tucked away: useful for fixing things or reporting a bug.
// Anything that looks like a key is blanked out first.
function deaiErrorDetail(company, detail) {
  var clean = String(detail).replace(/(AQ\.|AIza|sk-|sk_)[\w.-]{8,}/g, "[key hidden]").slice(0, 400);
  return h("details", { class: "error-detail" }, [
    h("summary", { text: "What " + company + " said" }),
    h("code", { text: clean })
  ]);
}

function deaiErrorAction(code, providerId) {
  var p = DEAI_PROVIDERS[providerId] || {};
  if (code === "no_credit" && p.billingUrl) return h("a", { href: p.billingUrl, target: "_blank", rel: "noopener", text: "Add credit ↗" });
  if (code === "key_rejected" && p.keyUrl) return h("a", { href: p.keyUrl, target: "_blank", rel: "noopener", text: "Get a new key ↗" });
  return null;
}

// ---------- connect your own AI ----------

function deaiConnect(opts) {
  opts = opts || {};
  var current = opts.provider && opts.provider !== "none" ? opts.provider : "anthropic";
  var root = h("div", { class: "connect" });
  var cards = h("div", { class: "choices", role: "radiogroup", "aria-label": "AI service" });
  var panel = h("div", { class: "connect-panel" });
  var name = "provider-" + (++deaiUid);

  ["anthropic", "openai", "gemini", "openrouter", "ollama"].forEach(function (id) {
    var p = DEAI_PROVIDERS[id];
    var input = h("input", { type: "radio", name: name, value: id });
    input.checked = id === current;
    input.addEventListener("change", function () { current = id; renderPanel(); });
    cards.appendChild(h("label", { class: "choice" }, [
      input,
      h("span", { class: "choice-title" }, [
        p.name,
        p.recommended ? h("span", { class: "badge", text: "Recommended" }) : null,
        h("span", { class: "choice-meta", text: p.cost })
      ]),
      h("span", { class: "choice-body", text: p.blurb })
    ]));
  });

  function selectCard(id) {
    var input = cards.querySelector("input[value='" + id + "']");
    if (input) input.checked = true;
    current = id;
  }

  function renderPanel(keepKey) {
    var p = DEAI_PROVIDERS[current];
    var keyValue = keepKey || "";
    panel.innerHTML = "";

    var steps = h("ol", { class: "steps" }, p.steps.map(function (s) {
      // Show Terminal commands as code.
      var m = s.match(/^(.*?:\s)(.+)$/);
      return h("li", null, current === "ollama" && m ? [m[1], h("code", { text: m[2] })] : [s]);
    }));

    var openBtn = p.keyUrl
      ? h("a", { class: "btn btn--ghost", href: p.keyUrl, target: "_blank", rel: "noopener", text: "Open " + p.company + " ↗" })
      : h("a", { class: "btn btn--ghost", href: "https://ollama.com/download", target: "_blank", rel: "noopener", text: "Get Ollama ↗" });

    var status = h("div", { class: "connect-status", "aria-live": "polite" });
    var connectBtn = h("button", { class: "btn", type: "button", text: "Connect" });

    var keyInput = null, keyField = null, reveal = null;
    if (p.needsKey) {
      keyInput = h("input", { class: "input input--mono", type: "password", autocomplete: "off", spellcheck: "false",
        placeholder: "Paste your key (" + p.keyPlaceholder + ")", "aria-label": p.company + " key" });
      keyInput.value = keyValue;
      reveal = h("button", { class: "btn btn--text", type: "button", text: "Show", "aria-label": "Show key" });
      reveal.addEventListener("click", function () {
        var showing = keyInput.type === "text";
        keyInput.type = showing ? "password" : "text";
        reveal.textContent = showing ? "Show" : "Hide";
      });
      keyField = h("label", { class: "field" }, [
        h("span", { text: "Your key" }),
        h("div", { class: "input-row" }, [keyInput, reveal]),
        h("span", { class: "small muted", text: "Stays on this device and is only ever sent to " + p.company + "." })
      ]);
      keyInput.addEventListener("input", function () {
        var guess = keyInput.value.trim().length >= 12 ? deaiDetectProvider(keyInput.value) : null; // wait for a real key, not half-typed letters
        connectBtn.disabled = !keyInput.value.trim();
        status.innerHTML = "";
        if (guess && guess !== current) {
          // Stay on the service the person picked; explain the mismatch and offer to switch.
          var v = keyInput.value, other = DEAI_PROVIDERS[guess];
          var here = p.keyPlaceholder ? " " + p.name + " keys start with " + p.keyPlaceholder.replace("…", "") + "." : "";
          connectBtn.disabled = true;
          status.appendChild(deaiStatus("hint",
            "That’s " + (/^[AEIOU]/.test(other.name) ? "an " : "a ") + other.name + " key, not " + (/^[AEIOU]/.test(p.name) ? "an " : "a ") + p.name + " one." + here,
            h("button", { class: "btn btn--sm", type: "button", text: "Use " + other.name + " instead", onclick: function () {
              selectCard(guess);
              renderPanel(v);
              panel.querySelector("input.input--mono").focus();
            } })));
        }
      });
      connectBtn.disabled = !keyValue;
    }

    var modelInput = h("input", { class: "input input--mono", type: "text", placeholder: p.defaultModel, spellcheck: "false", "aria-label": "Model name" });
    modelInput.value = opts.provider === current && opts.model ? opts.model : "";
    var advanced = h("details", { class: "advanced" }, [
      h("summary", { text: "Advanced: choose a model" }),
      h("label", { class: "field" }, [
        modelInput,
        h("span", { class: "small muted", text: "Leave empty to use " + p.modelLabel + ", which is fast and cheap." })
      ])
    ]);

    connectBtn.addEventListener("click", function () {
      var key = keyInput ? keyInput.value.trim() : "";
      var model = modelInput.value.trim();
      connectBtn.disabled = true;
      status.innerHTML = "";
      // The browser asks the person to allow this one service. Must run straight from the click.
      chrome.permissions.request({ origins: [p.origin] }).then(function (granted) {
        if (!granted) throw { code: "permission" };
        status.appendChild(deaiStatus("info", "Checking with " + p.company + "…"));
        return chrome.runtime.sendMessage({ type: "testConnection", provider: current, key: key, model: model });
      }).then(function (r) {
        // "Busy" means the key got through but the model is overloaded: save it anyway.
        if (!r.ok && r.code !== "busy") throw r;
        var busy = !r.ok;
        return Promise.all([
          chrome.storage.sync.set({ provider: current, model: model }),
          chrome.storage.local.set({ apiKey: key, lastError: null })
        ]).then(function () {
          status.innerHTML = "";
          status.appendChild(busy
            ? deaiStatus("hint", "Saved. " + p.company + "’s AI is overloaded right now, so deai uses the basic check until it calms down" + (current === "gemini" || current === "openrouter" ? ", and switches to a lighter model if it has to." : "."))
            : deaiStatus("ok", "Connected. " + (model || p.modelLabel) + " now reads the AI posts so you don’t have to."));
          if (opts.onConnected) opts.onConnected(current, { busy: busy });
        });
      }).catch(function (e) {
        var code = (e && e.code) || "unknown";
        status.innerHTML = "";
        status.appendChild(deaiStatus("error", DEAI_ERRORS[code] || DEAI_ERRORS.unknown, deaiErrorAction(code, current)));
        if (e && e.detail && e.detail !== code) status.appendChild(deaiErrorDetail(p.company, e.detail));
        connectBtn.disabled = false;
      });
    });

    panel.appendChild(h("div", { class: "connect-steps" }, [
      h("p", { class: "connect-steps-title", text: p.needsKey ? "Get your key" : "Set up Ollama" }),
      steps,
      openBtn
    ]));
    if (keyField) panel.appendChild(keyField);
    panel.appendChild(advanced);
    panel.appendChild(h("div", { class: "connect-actions" }, [connectBtn, opts.secondary || null]));
    panel.appendChild(status);
  }

  renderPanel();
  root.appendChild(h("p", { class: "connect-title", text: "Pick an AI service" }));
  root.appendChild(cards);
  root.appendChild(panel);
  return root;
}
