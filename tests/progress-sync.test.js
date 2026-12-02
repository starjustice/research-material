const test = require("node:test");
const assert = require("node:assert");
const P = require("../progress-sync.js");

const studyA = { done: { a: 1 }, checks: { c1: 1 }, last: "a", loop: { a: { e: 200, r1: 500 } }, review: { x: 1 } };
const studyB = { done: { b: 1 }, checks: {}, last: "b", loop: { a: { e: 100 }, b: { e: 300 } }, review: {} };

test("buildFile and parseFile make a round trip", () => {
  const file = P.buildFile({ study: studyA, quiz: null, cards: { v: 1, cards: {}, days: {} } }, Date.UTC(2026, 11, 2));
  assert.strictEqual(file.exportedAt, "2026-12-02T00:00:00.000Z");
  const back = P.parseFile(JSON.stringify(file));
  assert.ok(back.ok);
  assert.deepStrictEqual(back.file.study, studyA);
  assert.strictEqual(back.file.quiz, null);
});

test("parseFile explains what is wrong with a bad file", () => {
  assert.match(P.parseFile("hello").reason, /not valid JSON/);
  assert.match(P.parseFile('{"app":"other"}').reason, /not a progress file/);
  assert.match(P.parseFile('{"app":"ailearner-progress","version":9}').reason, /newer version/);
  assert.match(P.parseFile('{"app":"ailearner-progress","version":1,"cards":[1]}').reason, /cards part/);
});

test("study: topics join, and a step keeps the earlier time", () => {
  const m = P.mergeStudy(studyA, studyB);
  assert.deepStrictEqual(m.done, { a: 1, b: 1 });
  assert.deepStrictEqual(m.loop.a, { e: 100, r1: 500 });
  assert.deepStrictEqual(m.loop.b, { e: 300 });
  assert.strictEqual(m.last, "a");
  assert.deepStrictEqual(m.review, { x: 1 });
});

test("quiz: attempts join by time, and the question with more answers wins", () => {
  const a = { v: 1, lessons: { s1: { title: "S1", attempts: [{ t: 1, score: 2, total: 5 }], questions: { q1: { q: "Q1", right: 1, wrong: 3, lastRight: false } } } } };
  const b = { v: 1, lessons: {
    s1: { title: "S1", attempts: [{ t: 1, score: 2, total: 5 }, { t: 2, score: 4, total: 5 }], questions: { q1: { q: "Q1", right: 1, wrong: 1, lastRight: true }, q2: { q: "Q2", right: 1, wrong: 0, lastRight: true } } },
    s2: { title: "S2", attempts: [{ t: 3, score: 1, total: 5 }], questions: {} } } };
  const m = P.mergeQuiz(a, b);
  assert.deepStrictEqual(m.lessons.s1.attempts.map(x => x.t), [1, 2]);
  assert.strictEqual(m.lessons.s1.questions.q1.wrong, 3);
  assert.ok(m.lessons.s1.questions.q2);
  assert.ok(m.lessons.s2);
});

test("cards: the record with more answers wins, and study days take the larger count", () => {
  const a = { v: 1, cards: { x: { box: 2, due: 5, right: 2, wrong: 0 }, y: { box: 0, due: 1, right: 0, wrong: 1 } }, days: { "2026-12-01": 3 } };
  const b = { v: 1, cards: { x: { box: 1, due: 9, right: 1, wrong: 0 }, z: { box: 1, due: 2, right: 1, wrong: 0 } }, days: { "2026-12-01": 5, "2026-12-02": 1 } };
  const m = P.mergeCards(a, b);
  assert.strictEqual(m.cards.x.box, 2);
  assert.deepStrictEqual(Object.keys(m.cards).sort(), ["x", "y", "z"]);
  assert.deepStrictEqual(m.days, { "2026-12-01": 5, "2026-12-02": 1 });
});

test("merging is safe to repeat: the same file twice changes nothing more", () => {
  const local = { study: studyA, quiz: { v: 1, lessons: {} }, cards: { v: 1, cards: { x: { box: 1, due: 2, right: 1, wrong: 0 } }, days: {} } };
  const file = { study: studyB, quiz: null, cards: { v: 1, cards: { y: { box: 1, due: 3, right: 1, wrong: 0 } }, days: { "2026-12-02": 1 } } };
  const once = P.merge(local, file);
  const twice = P.merge(once, file);
  assert.deepStrictEqual(twice, once);
  assert.deepStrictEqual(once.quiz, local.quiz); // the file had no quiz part
});

test("merging into an empty browser gives the file's progress", () => {
  const file = { study: studyA, quiz: null, cards: null };
  const m = P.merge({ study: null, quiz: null, cards: null }, file);
  assert.deepStrictEqual(m.study.done, { a: 1 });
  assert.strictEqual(m.quiz, null);
});

test("describe counts the progress in each part", () => {
  assert.deepStrictEqual(P.describe({ study: studyA, quiz: { v: 1, lessons: { s: { attempts: [{ t: 1 }] }, e: { attempts: [] } } }, cards: { v: 1, cards: { x: {}, y: {} } } }),
    { topicsExplained: 1, quizLessons: 1, cardsAnswered: 2 });
  assert.deepStrictEqual(P.describe({}), { topicsExplained: 0, quizLessons: 0, cardsAnswered: 0 });
});

test("refresh page: a topic reviewed on either device stays reviewed, and it travels in the file", () => {
  const m = P.mergeRefresh({ "event-loop": true }, { closures: true, "event-loop": true });
  assert.deepStrictEqual(m, { "event-loop": true, closures: true });
  const file = P.buildFile({ refresh: { closures: true } });
  assert.deepStrictEqual(P.parseFile(JSON.stringify(file)).file.refresh, { closures: true });
  assert.match(P.parseFile('{"app":"ailearner-progress","version":1,"refresh":[1]}').reason, /refresh part/);
  const merged = P.merge({ refresh: { a: true } }, { refresh: { b: true } });
  assert.deepStrictEqual(merged.refresh, { a: true, b: true });
  assert.strictEqual(P.merge({ refresh: { a: true } }, { study: null }).refresh.a, true); // a file without the part leaves it alone
});
