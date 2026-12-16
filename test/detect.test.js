// Run with: node --test test/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const D = require("../extension/src/detect.js");

const AI_SLOP = `Most people don't realize this.

AI isn't just a tool. It's a teammate.

Here's what I learned after 30 days of using AI agents:

✅ They don't sleep
✅ They don't complain
✅ They scale infinitely

The result? A 10x team — without hiring.

In today's fast-paced world, you either leverage AI or you get left behind.

Let that sink in.

Agree? 👇
♻️ Repost if this helped`;

const HUMAN = `Last week I finally finished restoring my grandfather's old bike. It took me
almost a year, mostly weekends, and way too many trips to the hardware store. The
frame was rusted through in two places and a friend from the welding shop down the
road helped me patch it. My daughter painted the fenders. It's not perfect, the
brakes still squeak, but we rode it to the bakery on Sunday and it felt great.`;

const JOB = `We're hiring a senior product designer in Lisbon. You'd work with a small
team on our booking flow, talk to customers every week, and own the design system.
Send me a message if you're curious or know someone who might be.`;

const PASSING_MENTION = `Big week for our studio. We moved into the new space on Rua das Flores,
hired two junior designers, and finally shipped the booking redesign for the clinic.
The team did most of the research by sitting in the waiting room for three days and
talking to patients. We tried an AI note-taker once but went back to paper notebooks.
Thanks to everyone who helped us move the furniture on Saturday.`;

// ---------- written by AI ----------

test("AI slop scores high", () => {
  const r = D.aiWrittenScore(AI_SLOP);
  assert.ok(r.score >= 60, "score was " + r.score);
  assert.ok(r.signals.every((s) => s.label), "every signal has a label");
});

test("a personal story scores low", () => {
  assert.ok(D.aiWrittenScore(HUMAN).score < 30);
});

test("short posts are dampened", () => {
  assert.ok(D.aiWrittenScore("Let that sink in. Agree?").score < 30);
});

// ---------- about AI ----------

test("topic: a post about AI scores as main topic", () => {
  const r = D.topicScore("We just open-sourced our AI agent framework. It plugs into any LLM and handles memory and tools.");
  assert.ok(r.score >= 50, "score was " + r.score);
});

test("topic: a passing mention is low but not zero", () => {
  const r = D.topicScore(PASSING_MENTION);
  assert.ok(r.score > 0 && r.score < 50, "score was " + r.score);
});

test("topic: unrelated posts score zero", () => {
  assert.strictEqual(D.topicScore(JOB).score, 0);
  assert.strictEqual(D.topicScore(HUMAN).score, 0);
});

test("topic: no false hits inside other words or Portuguese 'ai'", () => {
  assert.strictEqual(D.topicScore("The air in Lisbon is great, said Aiden. Paid in full.").score, 0);
  assert.strictEqual(D.topicScore("ai que saudade da praia").score, 0);
});

test("topic: other languages", () => {
  assert.ok(D.topicScore("Como a inteligência artificial muda o design").score > 0);
});

test("topic: muted and extra words", () => {
  assert.strictEqual(D.topicScore("Lunch with Claude from finance", { mutedTerms: ["Claude"] }).score, 0);
  assert.ok(D.topicScore("Our new assistant is live", { extraTerms: ["assistant"] }).score > 0);
});

// ---------- traces ----------

test("trace: ChatGPT link in the text is proof", () => {
  const t = D.traces("Great read: https://example.com/article?utm_source=chatgpt.com");
  assert.deepStrictEqual(t.proof.map((p) => p.id), ["ai-link"]);
});

test("trace: ChatGPT link hidden in a (LinkedIn-encoded) href is proof", () => {
  const t = D.traces("Great read", { links: ["https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fexample.com%2F%3Futm_source%3Dchatgpt.com"] });
  assert.strictEqual(t.proof.length, 1);
});

test("trace: chatbot leftovers are proof", () => {
  assert.ok(D.traces("Certainly! Here's a LinkedIn post about leadership:\n\nLeaders listen.").proof.length);
  assert.ok(D.traces("Thanks for reading! [Your Name]").proof.length);
  assert.ok(D.traces("Revenue grew 40% 【4:0†source】 last year").proof.length);
});

test("trace: invisible characters are a hint, French spacing is not", () => {
  assert.strictEqual(D.traces("Hello world, this is a test").hints[0].id, "invisible-chars");
  assert.strictEqual(D.traces("Bonjour\u202F! Ça va\u202F? «\u202Foui\u202F»").hints.length, 0);
  assert.ok(D.traces("zero​width").hints.length);
});

test("trace: Content Credentials label is a hint", () => {
  assert.strictEqual(D.traces("Our new office", { contentCredentials: true }).hints[0].id, "content-credentials");
});

test("trace: clean human posts have no traces", () => {
  const t = D.traces(HUMAN, { links: ["https://example.com/bikes"] });
  assert.strictEqual(t.proof.length + t.hints.length, 0);
});

test("topic: words inside links don't count", () => {
  assert.strictEqual(D.topicScore("Good read: example.com/guide?utm_source=chatgpt.com").score, 0);
  assert.strictEqual(D.topicScore("See https://openai.com/blog for details on our trip").score, 0);
});

// Real-world shapes from the maintainer's feed (reworded, no names).
test("real feed: launch hype, company brag, model stunt are all about AI", () => {
  const posts = [
    "Há tempos um lançamento de IA não me empolgava tanto. Ontem a OpenAI fez de novo.",
    "We're delighted to be featured as a leading frontier firm in OpenAI's Q4 report on how companies are using AI.",
    "GPT-6.3 can guess your phone password from a video. 🤯\n\nIn 4 out of 5 tests it got it within 10 guesses."
  ];
  for (const p of posts) assert.ok(D.topicScore(p, {}).score >= 50, p);
});
