#!/usr/bin/env node
// Builds search-index.json for the quick search: every note and page of the site, with the titles of its sections.
// Run it after you add or change lessons, guides or pages:
//
//   node scripts/build-search-index.js
//
// tests/search-data.test.js fails when search-index.json is out of date.
const fs = require("node:fs");
const path = require("node:path");
const SUBJECT_NAMES = require("./subject-names.js");

const ROOT = path.resolve(__dirname, "..");
const SKIP_DIRS = new Set(["node_modules", "examples", "recordings", ".git", ".claude", "templates", "docs", "tests"]);
const BODY_MAX = 800;

// The pages that are not notes. They open straight from the address.
const TOOLS = [
  ["index.html", "Study Hub", "The home page: every subject, guide and tool"],
  ["today.html", "Today", "What to do now: topics to review, flashcards due, quiz questions to retry, what to learn next"],
  ["cards.html", "Interview flashcards", "The most likely interview questions, one at a time, with a day 1, 3, 7 and 21 schedule"],
  ["practice.html", "Practice in the browser", "Write the code on the page and run the tests here"],
  ["progress.html", "My quiz scores", "Your score on each lesson quiz and the questions to look at again"],
  ["study.html", "Study Route", "Pick what to learn, track your steps and see what is due for review"],
  ["speak.html", "Record my explanation", "Say it out loud and get the words written down"],
];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (SKIP_DIRS.has(e.name) || e.name.startsWith(".")) continue;
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) walk(abs, out);
    else out.push(abs);
  }
  return out;
}

// Markdown to plain text: the words a reader sees.
function plain(md) {
  // text in `code` is kept as it is, so a heading like `ApiResult<T>` keeps its T, as it does in the viewer
  const code = [];
  const s = md
    .replace(/`([^`]*)`/g, (m, c) => { code.push(c); return "\u0000" + (code.length - 1) + "\u0000"; })
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[\s(])[*_]([^*_\n]+)[*_]/g, "$1$2")
    .replace(/&nbsp;|&amp;|&lt;|&gt;/g, " ")
    .replace(/[|>#]/g, " ");
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => code[Number(i)]).replace(/\s+/g, " ").trim();
}

// The id the lesson viewer gives a section (see "Headings get ids" in viewer.html). Keep the two in step.
function headingId(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
}

// The H2 sections of a note, with the start of the text under each. A line inside a code fence is never a heading.
function sections(md) {
  const lines = md.split("\n");
  const out = [];
  const used = new Set();
  let fence = false, cur = null;
  const finish = () => { if (cur) { cur.b = plain(cur.lines.join("\n")).slice(0, BODY_MAX).trim(); delete cur.lines; out.push(cur); cur = null; } };
  for (const line of lines) {
    if (/^\s*```/.test(line)) { fence = !fence; if (cur) cur.lines.push(line.replace(/```.*/, "")); continue; }
    if (!fence && /^##\s+\S/.test(line)) {
      finish();
      const x = plain(line.replace(/^##\s+/, ""));
      let id = headingId(x), n = 2;
      const base = id;
      while (used.has(id)) id = base + "-" + n++;
      used.add(id);
      cur = { i: id, x, lines: [] };
      continue;
    }
    if (cur) cur.lines.push(fence ? "" : line); // code is left out of the search text
  }
  finish();
  return out;
}

// One line about the note: the first Remember line, or the first plain paragraph.
function describe(md) {
  const remember = /^>\s*\*\*Remember:\*\*\s*(.+)$/m.exec(md);
  if (remember) return plain(remember[1]).slice(0, 150);
  let fence = false;
  for (const line of md.split("\n").slice(1)) {
    if (/^\s*```/.test(line)) { fence = !fence; continue; }
    if (fence || !line.trim() || /^[>#|\-*<`\d]/.test(line.trim())) continue;
    const p = plain(line);
    if (p.length > 30) return p.slice(0, 150);
  }
  return "";
}

function kindOf(rel) {
  const base = path.basename(rel, ".md");
  if (rel.startsWith("interview/")) return "interview";
  if (rel.startsWith("my-learning/")) return "my notes";
  if (base === "README") return "map";
  if (base === "must-know-summary") return "summary";
  if (/^\d+-/.test(base)) return "lesson";
  return "guide";
}

function subjectOf(rel) {
  const parts = rel.split("/");
  if (parts[0] === "learn") return SUBJECT_NAMES[parts[1]] || (parts.length > 2 ? parts[1] : "Learn");
  if (parts[0] === "interview") return "Interview";
  return "My learning";
}

function htmlTitle(src, fallback) {
  const m = /<title>([^<]+)<\/title>/i.exec(src);
  return m ? m[1].replace(/\s*[·—|-]\s*Study Hub$/, "").trim() : fallback;
}

function buildIndex() {
  const index = [];
  for (const [file, t, d] of TOOLS) {
    if (fs.existsSync(path.join(ROOT, file))) index.push({ t, s: "Tools", k: "tool", u: file, d });
  }
  const files = ["learn", "interview", "my-learning"].flatMap(d => (fs.existsSync(path.join(ROOT, d)) ? walk(path.join(ROOT, d)) : []));
  for (const abs of files) {
    const rel = path.relative(ROOT, abs).split(path.sep).join("/");
    if (rel.endsWith(".md")) {
      const md = fs.readFileSync(abs, "utf8");
      const h1 = /^#\s+(.+)$/m.exec(md);
      if (!h1) continue;
      const t = plain(h1[1]).replace(/^\d+\.\s+/, "");
      index.push({ t, s: subjectOf(rel), k: kindOf(rel), u: "viewer.html?note=" + rel.slice(0, -3), d: describe(md), h: sections(md) });
    } else if (/^learn\/[^/]+\/visuals\/[^/]+\.html$/.test(rel)) {
      index.push({ t: htmlTitle(fs.readFileSync(abs, "utf8"), path.basename(rel, ".html")), s: subjectOf(rel), k: "step page", u: rel, d: "Step by step page. Press Next to watch it run." });
    } else if (/-cheatsheet\.html$/.test(rel)) {
      index.push({ t: htmlTitle(fs.readFileSync(abs, "utf8"), path.basename(rel, ".html")), s: subjectOf(rel), k: "cheatsheet", u: rel, d: "Visual cheatsheet: everything on one page." });
    }
  }
  return index;
}

function main() {
  const index = buildIndex();
  // one page per line, so a change to one lesson is a small change in git
  const text = "[\n" + index.map(p => JSON.stringify(p)).join(",\n") + "\n]";
  fs.writeFileSync(path.join(ROOT, "search-index.json"), text + "\n");
  const sectionsTotal = index.reduce((n, p) => n + (p.h ? p.h.length : 0), 0);
  console.log("search-index.json: " + index.length + " pages, " + sectionsTotal + " sections, " + Math.round(text.length / 1024) + " KB");
}

if (require.main === module) main();
module.exports = { buildIndex, sections, headingId, plain, describe };
