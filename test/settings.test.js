// Run with: node --test test/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const S = require("../extension/src/settings.js");

const base = Object.assign({}, S.DEAI_DEFAULTS);
const v = (o) => Object.assign({ topic: 0, written: 0, proof: [], hints: [] }, o);

test("dials: topic levels", () => {
  assert.deepStrictEqual(S.deaiDecide(v({ topic: 30 }), Object.assign({}, base, { topicLevel: "main" })), []);
  assert.deepStrictEqual(S.deaiDecide(v({ topic: 30 }), Object.assign({}, base, { topicLevel: "any" })), ["topic"]);
  assert.deepStrictEqual(S.deaiDecide(v({ topic: 90 }), Object.assign({}, base, { topicLevel: "off" })), []);
});

test("dials: writing levels", () => {
  const w = (level) => S.deaiDecide(v({ written: 70 }), Object.assign({}, base, { writingLevel: level }));
  assert.deepStrictEqual(w("none"), ["writing"]);
  assert.deepStrictEqual(w("little"), ["writing"]);
  assert.deepStrictEqual(w("lot"), []);
  assert.deepStrictEqual(w("any"), []);
});

test("traces: proof hides unless writing is 'any' or traces are off", () => {
  const p = v({ proof: [{ id: "ai-link" }] });
  assert.deepStrictEqual(S.deaiDecide(p, Object.assign({}, base, { writingLevel: "lot" })), ["trace"]);
  assert.deepStrictEqual(S.deaiDecide(p, Object.assign({}, base, { writingLevel: "any" })), []);
  assert.deepStrictEqual(S.deaiDecide(p, Object.assign({}, base, { hideTraces: false })), []);
});

test("traces: hints push the writing score up", () => {
  const h = v({ written: 50, hints: [{ id: "invisible-chars" }] });
  assert.deepStrictEqual(S.deaiDecide(h, base), ["writing"]); // 50 + 15 >= 60
});

test("keys: provider is detected from the key's first letters", () => {
  assert.strictEqual(S.deaiDetectProvider("sk-ant-api03-abc"), "anthropic");
  assert.strictEqual(S.deaiDetectProvider("sk-or-v1-abc"), "openrouter");
  assert.strictEqual(S.deaiDetectProvider("AIzaSyabc"), "gemini");
  assert.strictEqual(S.deaiDetectProvider("AQ.Ab8FAKEabc"), "gemini");
  assert.strictEqual(S.deaiDetectProvider("sk-proj-abc"), "openai");
  assert.strictEqual(S.deaiDetectProvider("hello"), null);
});
