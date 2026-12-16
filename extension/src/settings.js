// Shared by the page script, the background worker and every settings screen.
// Settings sync across the user's browsers (chrome.storage.sync).
// The API key does NOT: it lives in chrome.storage.local, on this device only.

var DEAI_DEFAULTS = {
  enabled: true,
  topicLevel: "main",       // off | main | any
  writingLevel: "little",   // none | little | lot | any
  hideTraces: true,         // always hide when an AI tool left a clear trace
  display: "collapse",      // collapse | remove
  provider: "none",         // none | anthropic | openai | gemini | openrouter | ollama
  model: "",                // empty = the provider's default
  extraTerms: [],
  mutedTerms: [],
  allowAuthors: []
};

// The two dials. Thresholds are on a 0-100 scale.
var DEAI_LEVELS = {
  topic: {
    question: "Hide posts about AI",
    order: ["off", "main", "any"],
    off:  { label: "Off",          threshold: null, help: "Posts about AI stay. Brave of you." },
    main: { label: "Main topic",   threshold: 50,   help: "Hides posts that are mostly about AI. A passing mention gets a pass." },
    any:  { label: "Any mention",  threshold: 15,   help: "Hides anything that so much as whispers “AI”. Monastery mode." }
  },
  writing: {
    question: "How much AI writing is OK?",
    order: ["none", "little", "lot", "any"],
    none:   { label: "None",     threshold: 35,   help: "Hides anything that smells even faintly of a chatbot." },
    little: { label: "A little", threshold: 60,   help: "Spell-check and a light polish are fine. Posts a chatbot mostly wrote are gone." },
    lot:    { label: "A lot",    threshold: 85,   help: "Only hides posts pasted straight from a chatbot, ✅ emojis and all." },
    any:    { label: "Any",      threshold: null, help: "AI-written posts stay. You do you." }
  }
};

var DEAI_PROVIDERS = {
  none: { name: "Basic check", needsKey: false },
  anthropic: {
    name: "Claude", company: "Anthropic", recommended: true, needsKey: true,
    defaultModel: "claude-haiku-5-5", modelLabel: "Claude Haiku 5.5",
    origin: "https://api.anthropic.com/*",
    keyPattern: /^sk-ant-/, keyPlaceholder: "sk-ant-…",
    keyUrl: "https://platform.claude.com/settings/keys",
    billingUrl: "https://platform.claude.com/settings/billing",
    cost: "About 1¢ per 200 posts",
    blurb: "Accurate and dirt cheap. Our pick (full disclosure: it helped build deai).",
    steps: [
      "Open the Claude Console and sign in. It’s separate from a claude.ai subscription.",
      "Add a few dollars of credit under Billing. $5 lasts most people a year or more.",
      "Go to API keys, click Create key, name it “deai” and copy it."
    ]
  },
  openai: {
    name: "OpenAI", company: "OpenAI", needsKey: true,
    defaultModel: "gpt-6-luna", modelLabel: "GPT-6 Luna",
    origin: "https://api.openai.com/*",
    keyPattern: /^sk-(proj-|svcacct-)?(?!ant-|or-)/, keyPlaceholder: "sk-…",
    keyUrl: "https://platform.openai.com/api-keys",
    billingUrl: "https://platform.openai.com/settings/organization/billing",
    cost: "About 1¢ per 200 posts",
    blurb: "If you already have an OpenAI account.",
    steps: [
      "Open the OpenAI Platform and sign in. It’s separate from a ChatGPT subscription.",
      "Add a few dollars of credit under Billing.",
      "Go to API keys, click Create new secret key, name it “deai” and copy it."
    ]
  },
  gemini: {
    name: "Gemini", company: "Google", needsKey: true,
    defaultModel: "gemini-3.5-flash-lite", modelLabel: "Gemini 3.5 Flash-Lite",
    origin: "https://generativelanguage.googleapis.com/*",
    keyPattern: /^(AQ\.|AIza)/, keyPlaceholder: "AQ.…", // new Google keys start with AQ., older ones with AIza
    keyUrl: "https://aistudio.google.com/apikey",
    cost: "Free tier available",
    blurb: "Has a free tier. Google may use free-tier text to improve its products.",
    steps: [
      "Open Google AI Studio and sign in with your Google account.",
      "Click Create API key and copy it."
    ]
  },
  openrouter: {
    name: "OpenRouter", company: "OpenRouter", needsKey: true,
    defaultModel: "google/gemini-3.8-flash", modelLabel: "Gemini 3.8 Flash via OpenRouter",
    origin: "https://openrouter.ai/*",
    keyPattern: /^sk-or-/, keyPlaceholder: "sk-or-…",
    keyUrl: "https://openrouter.ai/keys",
    billingUrl: "https://openrouter.ai/credits",
    cost: "Depends on the model you pick",
    blurb: "One key for hundreds of models.",
    steps: [
      "Open OpenRouter and sign in.",
      "Add a few dollars under Credits.",
      "Go to Keys, click Create key, name it “deai” and copy it."
    ]
  },
  ollama: {
    name: "Ollama", company: "On your computer", needsKey: false,
    defaultModel: "llama3.2", modelLabel: "Llama 3.2",
    origin: "http://localhost:11434/*",
    cost: "Free",
    blurb: "Free and fully private. Needs a little setup in Terminal.",
    steps: [
      "Install Ollama from ollama.com.",
      "In Terminal, download a model: ollama pull llama3.2",
      "Let deai talk to it. In Terminal: launchctl setenv OLLAMA_ORIGINS \"chrome-extension://*\"",
      "Quit Ollama from the menu bar and open it again. On Windows, set OLLAMA_ORIGINS to chrome-extension://* in Environment Variables instead."
    ]
  }
};

// Plain-language messages for everything that can go wrong with an AI provider.
var DEAI_ERRORS = {
  key_rejected:      "This key wasn’t accepted. Check that you copied all of it.",
  no_credit:         "Your account has no credit yet. Add a few dollars, then try again.",
  rate_limited:      "Too many checks at once. deai used the basic check for a moment.",
  model_not_found:   "The service didn’t recognise the model name. If you typed one under Advanced, clear it. If not, try again: deai looks up the newest model by itself.",
  unreachable:       "Couldn’t reach the service. Check your internet connection.",
  timeout:           "The AI took too long to answer, so deai used the basic check instead.",
  ollama_no_model:   "Ollama doesn’t have that model yet. In Terminal, run step 2 (ollama pull …), then try again.",
  ollama_unreachable:"Ollama isn’t running, or it isn’t allowing deai yet. See steps 3 and 4.",
  permission:        "deai needs your OK to talk to this service. Click Connect again and choose Allow.",
  no_key:            "Paste your key to turn on smart check.",
  bad_answer:        "The model replied in a way deai couldn’t read. Try the default model.",
  busy:              "The AI service is overloaded right now. deai uses the basic check until it calms down.",
  region:            "This service isn’t available in your country yet. Pick another one.",
  unknown:           "Something went wrong. Try again in a moment."
};

function deaiDetectProvider(key) {
  key = (key || "").trim();
  var order = ["anthropic", "openrouter", "gemini", "openai"];
  for (var i = 0; i < order.length; i++) {
    if (DEAI_PROVIDERS[order[i]].keyPattern.test(key)) return order[i];
  }
  return null;
}

function deaiModelLabel(s) {
  var p = DEAI_PROVIDERS[s.provider];
  if (!p || s.provider === "none") return "";
  return s.model ? s.model : p.modelLabel;
}

// v = { topic: 0-100, written: 0-100, proof: [...], hints: [...] }
// Returns why a post should be hidden: any of "topic", "trace", "writing" (empty = keep).
var DEAI_HINT_WEIGHT = 15;
function deaiDecide(v, s) {
  var why = [];
  var topicMax = DEAI_LEVELS.topic[s.topicLevel] ? DEAI_LEVELS.topic[s.topicLevel].threshold : null;
  var writeMax = DEAI_LEVELS.writing[s.writingLevel] ? DEAI_LEVELS.writing[s.writingLevel].threshold : null;
  var written = Math.min(100, v.written + DEAI_HINT_WEIGHT * (v.hints || []).length);
  if (topicMax !== null && v.topic >= topicMax) why.push("topic");
  if (writeMax !== null) {
    if (s.hideTraces && (v.proof || []).length) why.push("trace");
    else if (written >= writeMax) why.push("writing");
  }
  return why;
}

function deaiLoadSettings() {
  return chrome.storage.sync.get(DEAI_DEFAULTS);
}

if (typeof module !== "undefined") module.exports = { DEAI_DEFAULTS, DEAI_LEVELS, DEAI_PROVIDERS, DEAI_ERRORS, deaiDetectProvider, deaiDecide };
