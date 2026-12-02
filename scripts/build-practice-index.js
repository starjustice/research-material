#!/usr/bin/env node
// Builds practice-index.json: the list of exercises the website can run in the browser (practice.html).
// An exercise is a stub file (the starter code) with a test file next to it (NAME.js and NAME.test.js).
// A set that needs something the browser does not have (the Node crypto module, Buffer, ...) is listed as "needs a computer".
//
//   node scripts/build-practice-index.js
//
// tests/practice-data.test.js fails when practice-index.json is out of date.
const fs = require("node:fs");
const path = require("node:path");
const SUBJECT_NAMES = require("./subject-names.js");

const ROOT = path.resolve(__dirname, "..");
const SUPPORTED_MODULES = new Set(["node:test", "node:assert", "node:assert/strict", "node:vm"]);
// Things in the source that the browser cannot give, each with the words to show.
const UNSUPPORTED_GLOBALS = [
  [/\bBuffer\b/, "Buffer"],
  [/\bprocess\.(?!env\b|nextTick\b)[a-zA-Z]+/, "process"],
  [/\brequire\.resolve\b|\b__dirname\b|\b__filename\b/, "file paths"],
];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === "examples" || e.name.startsWith(".")) continue;
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) walk(abs, out);
    else if (e.name.endsWith(".test.js")) out.push(abs);
  }
  return out;
}

const requiresOf = (src) => [...src.matchAll(/require\(\s*(['"])([^'"]+)\1\s*\)/g)].map(m => m[2]);

// The source files a test depends on, through relative requires. Returns { files, problems }.
function dependencies(testAbs) {
  const files = new Map(); // abs path -> source
  const problems = [];
  const visit = (abs, src) => {
    for (const spec of requiresOf(src)) {
      if (spec.startsWith("node:")) { if (!SUPPORTED_MODULES.has(spec)) problems.push(spec); continue; }
      if (!spec.startsWith(".")) { problems.push("the package " + spec); continue; }
      let dep = path.resolve(path.dirname(abs), spec);
      if (!fs.existsSync(dep) && fs.existsSync(dep + ".js")) dep += ".js";
      if (!fs.existsSync(dep) || fs.statSync(dep).isDirectory()) { problems.push("the file " + spec); continue; }
      if (!dep.endsWith(".js")) { problems.push("the file " + spec); continue; }
      if (files.has(dep)) continue;
      const dsrc = fs.readFileSync(dep, "utf8");
      files.set(dep, dsrc);
      visit(dep, dsrc);
    }
    for (const [re, why] of UNSUPPORTED_GLOBALS) if (re.test(src)) problems.push(why);
  };
  const tsrc = fs.readFileSync(testAbs, "utf8");
  visit(testAbs, tsrc);
  return { files: [...files.keys()], problems: [...new Set(problems)] };
}

function lessonFor(subject, base) {
  const num = /^(\d+)-/.exec(base);
  if (!num) return null;
  const dir = path.join(ROOT, "learn", subject);
  const file = fs.readdirSync(dir).find(f => f.startsWith(num[1] + "-") && f.endsWith(".md"));
  if (!file) return null;
  const rel = "learn/" + subject + "/" + file;
  const heading = fs.readFileSync(path.join(ROOT, rel), "utf8").split("\n").find(l => /^#\s/.test(l)) || "";
  return { title: heading.replace(/^#\s+\d+\.?\s*/, "").trim(), href: "viewer.html?note=" + rel.replace(/\.md$/, "") };
}

const prettify = (slug) => slug.replace(/^\d+-/, "").replace(/-/g, " ").replace(/^./, c => c.toUpperCase());

function buildIndex() {
  const out = [];
  for (const testAbs of walk(path.join(ROOT, "learn")).sort()) {
    const rel = path.relative(ROOT, testAbs).split(path.sep).join("/");
    const [, subject] = rel.split("/");
    const dir = path.dirname(testAbs);
    const base = path.basename(testAbs, ".test.js");
    const { files, problems } = dependencies(testAbs);
    // the files the learner edits: the stubs next to the test (not helpers in other folders)
    const editable = files.filter(f => path.dirname(f) === dir).map(f => path.basename(f));
    if (!editable.length) continue; // a test with no stub is not an exercise
    const helpers = files.filter(f => path.dirname(f) !== dir).map(f => path.relative(ROOT, f).split(path.sep).join("/"));
    const lesson = lessonFor(subject, base);
    const dirName = path.basename(dir);
    const title = lesson ? lesson.title : prettify(dirName === "practice" ? base : dirName + " " + base);
    out.push({
      id: rel.replace(/\.test\.js$/, ""), subject, subjectName: SUBJECT_NAMES[subject] || subject, title,
      lessonHref: lesson ? lesson.href : null, files: editable, helpers,
      supported: problems.length === 0, reason: problems.join(", "),
    });
  }
  return out;
}

function main() {
  const index = buildIndex();
  fs.writeFileSync(path.join(ROOT, "practice-index.json"), JSON.stringify(index, null, 1) + "\n");
  const ok = index.filter(x => x.supported).length;
  console.log("practice-index.json: " + index.length + " exercises, " + ok + " run in the browser, " + (index.length - ok) + " need a computer");
}

if (require.main === module) main();
module.exports = { buildIndex, dependencies, requiresOf };
