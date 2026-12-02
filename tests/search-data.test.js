// search-index.json lists every page and section for the quick search. If this test fails, run:  node scripts/build-search-index.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { buildIndex, sections, headingId, plain, describe } = require("../scripts/build-search-index.js");

const ROOT = path.resolve(__dirname, "..");
const index = JSON.parse(fs.readFileSync(path.join(ROOT, "search-index.json"), "utf8"));

test("search-index.json is up to date", () => {
  assert.deepStrictEqual(index, buildIndex());
});

test("every page has a title and an address that exists, and every section id is unique in its page", () => {
  assert.ok(index.length > 300, "found only " + index.length + " pages");
  for (const p of index) {
    assert.ok(p.t && p.s && p.k && p.u, "incomplete entry: " + JSON.stringify(p).slice(0, 80));
    const file = p.u.startsWith("viewer.html?note=") ? p.u.replace("viewer.html?note=", "") + ".md" : p.u;
    assert.ok(fs.existsSync(path.join(ROOT, file)), p.t + " points to a missing file: " + file);
    const ids = new Set();
    for (const h of p.h || []) {
      assert.ok(h.i && h.x, "a section of " + p.t + " has no id or title");
      assert.ok(!ids.has(h.i), p.t + " has two sections with the id " + h.i);
      ids.add(h.i);
    }
  }
});

test("the index stays small enough to load on a phone", () => {
  const bytes = fs.statSync(path.join(ROOT, "search-index.json")).size;
  assert.ok(bytes < 4 * 1024 * 1024, "search-index.json is " + Math.round(bytes / 1024) + " KB. Lower BODY_MAX in scripts/build-search-index.js");
});

test("headingId gives the same id as the lesson viewer", () => {
  // the viewer: h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section"
  assert.strictEqual(headingId("5. Generic types: ApiResult and a default"), "5-generic-types-apiresult-and-a-default");
  assert.strictEqual(headingId("★★★ Learn these first"), "learn-these-first");
  assert.strictEqual(headingId("???"), "section");
});

test("sections skips code fences, numbers repeated titles like the viewer, and cleans the text", () => {
  const md = "# T\n\n## One `x`\nText with [a link](u) and **bold**.\n```js\n## not a heading\nconst a = 1;\n```\n## One `x`\nmore\n";
  const s = sections(md);
  assert.deepStrictEqual(s.map(x => x.i), ["one-x", "one-x-2"]);
  assert.strictEqual(s[0].b, "Text with a link and bold.");
  assert.strictEqual(plain("<b>hi</b> `code` | a"), "hi code a");
});

test("describe prefers the Remember line", () => {
  assert.strictEqual(describe("# T\n\n> **Remember:** Keep it **simple**.\n\nA long plain paragraph that is more than thirty characters."), "Keep it simple.");
  assert.match(describe("# T\n\n> meta\n\nA long plain paragraph that is more than thirty characters."), /^A long plain paragraph/);
});

test("the lessons and tools people search for are in the index", () => {
  const titles = index.map(p => p.t);
  for (const t of ["Closures", "Generics", "Today", "Interview flashcards", "Practice in the browser"]) assert.ok(titles.includes(t), t + " is missing");
});
