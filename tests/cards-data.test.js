// cards.json is built from the "questions most likely to come up" and "More questions to practice" tables. If this test fails, run:  node scripts/build-cards.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { buildCards, questionRows, splitQuestion, lessonNumbers, splitRow } = require("../scripts/build-cards.js");

const ROOT = path.resolve(__dirname, "..");
const cards = JSON.parse(fs.readFileSync(path.join(ROOT, "cards.json"), "utf8"));

test("cards.json is up to date with the summary pages", () => {
  assert.deepStrictEqual(cards, buildCards());
});

test("every question row of every summary page became a card", () => {
  let rows = 0;
  for (const e of fs.readdirSync(path.join(ROOT, "learn"), { withFileTypes: true })) {
    const f = path.join(ROOT, "learn", e.name, "must-know-summary.md");
    if (e.isDirectory() && fs.existsSync(f)) rows += questionRows(fs.readFileSync(f, "utf8")).length;
  }
  assert.ok(rows >= 60, "found only " + rows + " rows");
  assert.strictEqual(cards.length, rows);
});

test("every card has a question, an answer and a unique id", () => {
  const ids = new Set();
  for (const c of cards) {
    assert.ok(c.q && c.q.length > 5, "short question: " + c.q);
    assert.ok(c.answer && c.answer.length > 30, "short answer for: " + c.q);
    assert.ok(!ids.has(c.id), "two cards share an id: " + c.q);
    ids.add(c.id);
    assert.ok(c.subject && c.subjectName);
    assert.ok(!c.q.includes("—") && !c.answer.includes("—"), "em dash in: " + c.q);
  }
});

test("every lesson and link of a card points to a file that exists", () => {
  for (const c of cards) {
    const hrefs = c.lessons.map(l => l.href).concat([...c.answer.matchAll(/\]\((viewer\.html\?note=[^)]+)\)/g)].map(m => m[1]));
    for (const h of hrefs) {
      const rel = h.replace("viewer.html?note=", "") + ".md";
      assert.ok(fs.existsSync(path.join(ROOT, rel)), c.q + " links to a missing file: " + rel);
    }
  }
});

test("splitQuestion separates the lesson reference from the question", () => {
  assert.deepStrictEqual(splitQuestion('"What is a closure?" (05)'), { q: "What is a closure?", refs: "05" });
  assert.deepStrictEqual(splitQuestion('"`any` vs `unknown`?" (lesson 02, 07)'), { q: "`any` vs `unknown`?", refs: "lesson 02, 07" });
  assert.deepStrictEqual(splitQuestion('Two sum, or "find duplicates". Use a hash map. (02)').refs, "02");
  assert.deepStrictEqual(splitQuestion("No reference here"), { q: "No reference here", refs: "" });
});

test("lessonNumbers reads the lesson numbers and skips guide sections", () => {
  assert.deepStrictEqual(lessonNumbers("11, 9, 10"), ["11", "09", "10"]);
  assert.deepStrictEqual(lessonNumbers("lesson 02, 07"), ["02", "07"]);
  assert.deepStrictEqual(lessonNumbers("2.2, 2.3, lessons 03 and 04"), ["03", "04"]);
  assert.deepStrictEqual(lessonNumbers("1.3"), []);
  assert.deepStrictEqual(lessonNumbers(""), []);
});

test("splitRow keeps an escaped pipe inside its cell", () => {
  assert.deepStrictEqual(splitRow("| 7 | Q | `Pick<User, \"id\" \\| \"name\">` here |"), ["7", "Q", '`Pick<User, "id" | "name">` here']);
});
