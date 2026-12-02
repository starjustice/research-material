#!/usr/bin/env node
// Builds cards.json (the flashcards) from the "questions most likely to come up" table of every
// learn/<subject>/must-know-summary.md. Run it after you change one of those tables:
//
//   node scripts/build-cards.js
//
// tests/cards-data.test.js fails when cards.json is out of date.
const fs = require("node:fs");
const path = require("node:path");
const { cardId } = require("../cards-helpers.js");

const ROOT = path.resolve(__dirname, "..");

const SUBJECT_NAMES = {
  "backend-api": "Backend and API", database: "Database", "devops-cloud": "DevOps and Cloud", javascript: "JavaScript",
  networking: "Networking", "problem-solving": "Problem Solving", react: "React", "react-native": "React Native",
  "system-design": "System Design", typescript: "TypeScript",
};

// Splits one table row into cells. A pipe inside a cell is written \| and stays in the cell.
function splitRow(line) {
  const cells = [];
  let cur = "";
  const body = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < body.length; i++) {
    if (body[i] === "\\" && body[i + 1] === "|") { cur += "|"; i++; }
    else if (body[i] === "|") { cells.push(cur.trim()); cur = ""; }
    else cur += body[i];
  }
  cells.push(cur.trim());
  return cells;
}

// The table rows of the section whose heading ends with "questions most likely to come up".
function questionRows(md) {
  const lines = md.split("\n");
  const start = lines.findIndex(l => /^##\s.*questions most likely to come up/i.test(l));
  if (start === -1) return [];
  const rows = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^##\s/.test(lines[i])) break;
    if (!/^\|/.test(lines[i])) continue;
    const cells = splitRow(lines[i]);
    if (cells.length >= 3 && /^\d+$/.test(cells[0])) rows.push({ n: Number(cells[0]), question: cells[1], answer: cells[2] });
  }
  return rows;
}

// "Question text" (lesson 01, 05)  ->  { q: "Question text", refs: "lesson 01, 05" }
function splitQuestion(cell) {
  const m = /^(.*?)\s*\(((?:lessons?\s*)?\d[\d.,\sa-z]*)\)\s*$/is.exec(cell);
  const q = (m ? m[1] : cell).trim();
  // a question that is only one quoted sentence is shown without the quote marks
  const bare = /^"([^"]+)"$/.exec(q);
  return { q: bare ? bare[1] : q, refs: m ? m[2].trim() : "" };
}

// The lesson numbers a reference like "11, 9, 10", "lesson 02, 07" or "2.2, lessons 03 and 04" points to inside this subject.
// A number with a dot (2.2) points into a guide, not a lesson, so it is skipped.
function lessonNumbers(refs) {
  if (!refs) return [];
  const afterWord = /lessons?\s*([\d,\sand]+)/gi;
  const found = [];
  let m;
  while ((m = afterWord.exec(refs))) found.push(...m[1].match(/\d+/g));
  if (!found.length && !/lesson/i.test(refs)) {
    for (const tok of refs.split(/[,\s]+/)) if (/^\d{1,2}$/.test(tok)) found.push(tok);
  }
  return [...new Set(found.map(n => n.padStart(2, "0")))];
}

function lessonFor(subject, num) {
  const dir = path.join(ROOT, "learn", subject);
  const file = fs.readdirSync(dir).find(f => new RegExp("^" + num + "-.*\\.md$").test(f));
  if (!file) return null;
  const rel = "learn/" + subject + "/" + file;
  const heading = fs.readFileSync(path.join(ROOT, rel), "utf8").split("\n").find(l => /^#\s/.test(l)) || "";
  const title = heading.replace(/^#\s+\d+\.?\s*/, "").trim() || file;
  return { n: num, title, href: "viewer.html?note=" + rel.replace(/\.md$/, "") };
}

// A relative link to another page of the repo becomes a link the website can open.
function fixLinks(answer, subject) {
  return answer.replace(/\]\(([^)\s]+)\)/g, (whole, url) => {
    if (/^https?:/.test(url)) return whole;
    const abs = path.posix.normalize(path.posix.join("learn", subject, url.split("#")[0]));
    return "](" + (abs.endsWith(".md") ? "viewer.html?note=" + abs.slice(0, -3) : abs) + ")";
  });
}

function buildCards() {
  const cards = [];
  const subjects = fs.readdirSync(path.join(ROOT, "learn"), { withFileTypes: true })
    .filter(e => e.isDirectory() && fs.existsSync(path.join(ROOT, "learn", e.name, "must-know-summary.md")))
    .map(e => e.name)
    .sort();
  for (const subject of subjects) {
    const md = fs.readFileSync(path.join(ROOT, "learn", subject, "must-know-summary.md"), "utf8");
    for (const row of questionRows(md)) {
      const { q, refs } = splitQuestion(row.question);
      const lessons = lessonNumbers(refs).map(n => lessonFor(subject, n)).filter(Boolean);
      cards.push({
        id: cardId(subject + ":" + q), subject, subjectName: SUBJECT_NAMES[subject] || subject, q,
        answer: fixLinks(row.answer, subject), lessons,
      });
    }
  }
  return cards;
}

function main() {
  const cards = buildCards();
  fs.writeFileSync(path.join(ROOT, "cards.json"), JSON.stringify(cards, null, 1) + "\n");
  const by = {};
  for (const c of cards) by[c.subject] = (by[c.subject] || 0) + 1;
  console.log("cards.json: " + cards.length + " cards", by);
}

if (require.main === module) main();
module.exports = { buildCards, questionRows, splitQuestion, lessonNumbers, splitRow, fixLinks };
