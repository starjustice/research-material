const test = require("node:test");
const assert = require("node:assert");
const S = require("../search-helpers.js");

const index = [
  { t: "Closures", s: "JavaScript", k: "lesson", u: "viewer.html?note=learn/javascript/05-closures", d: "A closure is a function plus the scope it was made in.",
    h: [{ i: "1-the-idea", x: "1. The idea: a locker and a key", b: "A function keeps a key to the scope where it was made." },
        { i: "7-mistake", x: "7. Mistake 4: an old value in React", b: "A stale closure reads the count from an old render." },
        { i: "15-review-questions", x: "15. Review questions", b: "What is a closure?" }] },
  { t: "Resolvers and the N+1 problem", s: "Backend and API", k: "lesson", u: "viewer.html?note=learn/backend-api/05-resolvers", d: "One query per row is slow.",
    h: [{ i: "3-fix", x: "3. The fix: a DataLoader", b: "Batch the lookups into one call." }] },
  { t: "Access and refresh tokens", s: "Backend and API", k: "lesson", u: "viewer.html?note=learn/backend-api/07-tokens", d: "A short token and a long one.",
    h: [{ i: "2-jwt", x: "2. A JWT is a signed note", b: "The server can check it without a database." }] },
  { t: "Today", s: "Tools", k: "tool", u: "today.html", d: "What to do now" },
];

test("terms keeps n+1, c# and node.js as one word", () => {
  assert.deepStrictEqual(S.terms("N+1 problem"), ["n+1", "problem"]);
  assert.deepStrictEqual(S.terms("  C#, node.js. "), ["c#", "node.js"]);
  assert.deepStrictEqual(S.terms(""), []);
});

test("a title match comes first and a plural finds the singular", () => {
  const r = S.search(index, "closures");
  assert.strictEqual(r[0].type, "page");
  assert.strictEqual(r[0].title, "Closures");
  assert.ok(r.some(x => x.type === "section" && x.hash === "7-mistake"));
});

test("a section is found by its title or by its text, and links to its id", () => {
  const byTitle = S.search(index, "dataloader");
  assert.strictEqual(byTitle[0].type, "section");
  assert.strictEqual(byTitle[0].href, "viewer.html?note=learn/backend-api/05-resolvers#3-fix");
  const byText = S.search(index, "stale");
  assert.strictEqual(byText[0].hash, "7-mistake");
  assert.match(byText[0].snippetHtml, /<mark>stale<\/mark>/);
});

test("every word has to be found", () => {
  assert.strictEqual(S.search(index, "closure banana").length, 0);
  assert.ok(S.search(index, "stale closure").length > 0);
});

test("n+1 and jwt refresh work", () => {
  assert.strictEqual(S.search(index, "n+1")[0].title, "Resolvers and the N+1 problem");
  assert.strictEqual(S.search(index, "jwt refresh")[0].page, "viewer.html?note=learn/backend-api/07-tokens");
});

test("the page being read puts its own sections first", () => {
  const current = "viewer.html?note=learn/javascript/05-closures";
  const r = S.search(index, "question", { current });
  assert.strictEqual(r[0].page, current);
});

test("generic sections rank below real ones", () => {
  const r = S.search(index, "closure");
  const review = r.findIndex(x => x.hash === "15-review-questions");
  const mistake = r.findIndex(x => x.hash === "7-mistake");
  assert.ok(mistake >= 0 && (review < 0 || mistake < review));
});

test("at most perPage sections from one page, and the limit is kept", () => {
  assert.ok(S.search(index, "a", { perPage: 1 }).filter(x => x.page.includes("05-closures") && x.type === "section").length <= 1);
  assert.ok(S.search(index, "a", { limit: 2 }).length <= 2);
});

test("highlight escapes the text and marks every found word", () => {
  assert.strictEqual(S.highlight("a <b> closure & Closures", ["closure"]), "a &lt;b&gt; <mark>closure</mark> &amp; <mark>Closure</mark>s");
  assert.strictEqual(S.highlight("1 + 1", ["n+1"]), "1 + 1");
  assert.strictEqual(S.highlight("n+1 queries", ["n+1"]), "<mark>n+1</mark> queries");
});

test("snippet cuts around the first found word", () => {
  const long = "x".repeat(200) + " needle " + "y".repeat(200);
  const s = S.snippet(long, ["needle"], 60);
  assert.ok(s.includes("needle") && s.startsWith("…") && s.endsWith("…") && s.length < 70);
});
