// practice-index.json lists the exercises the website can run. If this test fails, run:  node scripts/build-practice-index.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { buildIndex, requiresOf } = require("../scripts/build-practice-index.js");

const ROOT = path.resolve(__dirname, "..");
const index = JSON.parse(fs.readFileSync(path.join(ROOT, "practice-index.json"), "utf8"));

test("practice-index.json is up to date", () => {
  assert.deepStrictEqual(index, buildIndex());
});

test("every exercise has a stub, a test, a title and a unique id", () => {
  const ids = new Set();
  assert.ok(index.length > 80, "found only " + index.length);
  for (const e of index) {
    assert.ok(!ids.has(e.id), "two exercises share the id " + e.id);
    ids.add(e.id);
    assert.ok(e.title && e.subjectName, e.id + " needs a title");
    assert.ok(fs.existsSync(path.join(ROOT, e.id + ".test.js")), e.id + " has no test file");
    assert.ok(e.files.length > 0);
    for (const f of e.files) assert.ok(fs.existsSync(path.join(ROOT, path.dirname(e.id), f)), e.id + " is missing " + f);
    for (const h of e.helpers) assert.ok(fs.existsSync(path.join(ROOT, h)), e.id + " is missing the helper " + h);
    if (!e.supported) assert.ok(e.reason, e.id + " says it needs a computer but does not say why");
    assert.ok(!e.title.includes("—"));
  }
});

test("a lesson link points to a file that exists", () => {
  for (const e of index) {
    if (!e.lessonHref) continue;
    assert.ok(fs.existsSync(path.join(ROOT, e.lessonHref.replace("viewer.html?note=", "") + ".md")), e.id + " links to a missing lesson");
  }
});

test("the exercises that need a computer are the ones that use Node only things", () => {
  const needs = index.filter(e => !e.supported);
  assert.ok(needs.length > 5 && needs.length < 40);
  const js = index.find(e => e.id === "learn/javascript/practice/05-closures");
  assert.ok(js && js.supported, "closures only mentions fs inside a code string, so it runs in the browser");
});

test("requiresOf finds the modules a file asks for", () => {
  assert.deepStrictEqual(requiresOf(`const a = require("node:test");\nconst { b } = require('./b');`), ["node:test", "./b"]);
});
