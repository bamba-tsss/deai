// Stand-in for the browser's extension APIs, so deai's screens can be previewed as plain web pages.
// Dev only: never loaded by the real extension.
(function () {
  var KEY = "deai-preview-store";
  var store = JSON.parse(localStorage.getItem(KEY) || '{"sync":{},"local":{}}');
  // Match the fake page status below (4 hidden), so the popup's header agrees with it.
  if (!store.local.stats) store.local.stats = { day: new Date().toISOString().slice(0, 10), hidden: 4 };
  var listeners = [];
  function persist() { localStorage.setItem(KEY, JSON.stringify(store)); }
  function clone(o) { return JSON.parse(JSON.stringify(o || {})); }
  function area(name) {
    return {
      get: function (defs) { return Promise.resolve(Object.assign(clone(defs), clone(store[name]))); },
      set: function (o) {
        var changes = {};
        Object.keys(o).forEach(function (k) { changes[k] = { newValue: o[k] }; });
        Object.assign(store[name], clone(o));
        persist();
        listeners.forEach(function (l) { l(changes, name); });
        return Promise.resolve();
      }
    };
  }
  window.chrome = {
    storage: { sync: area("sync"), local: area("local"), onChanged: { addListener: function (f) { listeners.push(f); } } },
    permissions: { request: function () { return Promise.resolve(true); }, contains: function () { return Promise.resolve(true); } },
    tabs: { query: function () { return Promise.resolve([{ id: 1, url: "https://www.linkedin.com/feed/" }]); },
            sendMessage: function (id, msg) {
              if (msg.type === "pageStatus") return Promise.resolve({ enabled: true, posts: 14, noText: 0, checked: 14, hidden: 4 });
              if (msg.type === "pageReport") return Promise.resolve({ text: "deai report (preview)" });
              return Promise.resolve();
            },
            reload: function () {}, create: function () {} },
    runtime: {
      // Pages can call window.deaiAsk({type: "pageReport"}) to talk to content.js.
      onMessage: { addListener: function (fn) { window.deaiAsk = function (m) { var out; fn(m, {}, function (r) { out = r; }); return out; }; } },
      getManifest: function () { return { version: "0.2.0" }; },
      getURL: function (p) { return "/extension/" + p; },
      sendMessage: function (msg) {
        if (msg.type === "testConnection") {
          return new Promise(function (resolve) {
            setTimeout(function () {
              var key = msg.key || "";
              if (/bad/.test(key)) resolve({ ok: false, code: "key_rejected" });
              else if (/broke/.test(key)) resolve({ ok: false, code: "no_credit" });
              else if (/busy/.test(key)) resolve({ ok: false, code: "busy", detail: "HTTP 503 This model is currently experiencing high demand." });
              else if (/weird/.test(key)) resolve({ ok: false, code: "unknown", detail: "HTTP 400 Invalid JSON payload received. Unknown name \"responseMimeType\" (key AIzaFAKEFAKEFAKEFAKE1234)" });
              else resolve({ ok: true, verdict: { topic: 90, written: 85 } });
            }, 900);
          });
        }
        // Set localStorage "deai-preview-ai" to "hang" to fake an AI that never answers.
        if (msg.type === "classify") return localStorage.getItem("deai-preview-ai") === "hang"
          ? new Promise(function () {})
          : Promise.resolve({ error: "preview" });
        return Promise.resolve();
      }
    }
  };
  window.deaiPreviewReset = function () { localStorage.removeItem(KEY); location.reload(); };
})();
