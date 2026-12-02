const test = require("node:test");
const assert = require("node:assert");
const H = require("../cards-helpers.js");

// Local-time dates, so the tests give the same result in every time zone.
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h, 0, 0).getTime();
const NOW = at(2026, 12, 2, 9);
const cards = [
  { id: "a", subject: "database", q: "A" },
  { id: "b", subject: "database", q: "B" },
  { id: "c", subject: "react", q: "C" },
  { id: "d", subject: "react", q: "D" },
];

test("cardId is stable and differs for different text", () => {
  assert.strictEqual(H.cardId("x"), H.cardId("x"));
  assert.notStrictEqual(H.cardId("x"), H.cardId("y"));
});

test("a card you knew moves up one box and comes back after 1, 3, 7 and 21 days", () => {
  let store = H.emptyStore();
  const waits = [];
  let now = NOW;
  for (let i = 0; i < 6; i++) {
    store = H.grade(store, "a", "knew", now);
    const rec = store.cards.a;
    waits.push(Math.round((rec.due - H.dayStart(now)) / 86400000));
    now = rec.due; // study it again on the day it comes back
  }
  assert.deepStrictEqual(waits, [1, 3, 7, 21, 21, 21]);
  assert.strictEqual(store.cards.a.box, 4);
});

test("a card you missed goes back to box 0 and is due at once", () => {
  let store = H.grade(H.emptyStore(), "a", "knew", NOW);
  store = H.grade(store, "a", "knew", at(2026, 12, 3));
  assert.strictEqual(store.cards.a.box, 2);
  store = H.grade(store, "a", "missed", at(2026, 12, 6));
  assert.strictEqual(store.cards.a.box, 0);
  assert.strictEqual(H.stateOf(store, "a", at(2026, 12, 6, 15)), "due");
  assert.strictEqual(store.cards.a.wrong, 1);
});

test("almost keeps the box and comes back tomorrow", () => {
  let store = H.grade(H.emptyStore(), "a", "knew", NOW);
  store = H.grade(store, "a", "knew", at(2026, 12, 3));
  const box = store.cards.a.box;
  store = H.grade(store, "a", "almost", at(2026, 12, 6, 22));
  assert.strictEqual(store.cards.a.box, box);
  assert.strictEqual(H.stateOf(store, "a", at(2026, 12, 6, 23)), "later");
  assert.strictEqual(H.stateOf(store, "a", at(2026, 12, 7, 8)), "due");
});

test("a card reviewed late in the evening is due the next morning", () => {
  const store = H.grade(H.emptyStore(), "a", "knew", at(2026, 12, 2, 22));
  assert.strictEqual(H.stateOf(store, "a", at(2026, 12, 2, 23)), "later");
  assert.strictEqual(H.stateOf(store, "a", at(2026, 12, 3, 7)), "due");
});

test("grade leaves the old store alone and rejects a wrong result", () => {
  const before = H.emptyStore();
  H.grade(before, "a", "knew", NOW);
  assert.deepStrictEqual(before, H.emptyStore());
  assert.throws(() => H.grade(before, "a", "maybe", NOW));
});

test("normalizeStore repairs a broken store", () => {
  assert.deepStrictEqual(H.normalizeStore(null), H.emptyStore());
  assert.deepStrictEqual(H.normalizeStore({ v: 2 }), H.emptyStore());
  assert.deepStrictEqual(H.normalizeStore({ v: 1, cards: {} }), { v: 1, cards: {}, days: {} });
});

test("dueCards lists the least known first, then the oldest", () => {
  let store = H.emptyStore();
  store = H.grade(store, "a", "knew", at(2026, 11, 1));
  store = H.grade(store, "a", "knew", at(2026, 11, 2)); // box 2
  store = H.grade(store, "b", "knew", at(2026, 11, 20)); // box 1
  store = H.grade(store, "c", "missed", at(2026, 11, 25)); // box 0
  const due = H.dueCards(cards, store, NOW).map(c => c.id);
  assert.deepStrictEqual(due, ["c", "b", "a"]);
  assert.deepStrictEqual(H.dueCards(cards, store, NOW, "react").map(c => c.id), ["c"]);
});

test("buildQueue puts due cards first and adds a limited number of new ones", () => {
  const store = H.grade(H.emptyStore(), "c", "missed", at(2026, 12, 1));
  const q = H.buildQueue(cards, store, NOW, { newLimit: 2 }).map(c => c.id);
  assert.deepStrictEqual(q, ["c", "a", "b"]);
  const all = H.buildQueue(cards, store, NOW, { mode: "all", subject: "database", rng: () => 0 }).map(c => c.id).sort();
  assert.deepStrictEqual(all, ["a", "b"]);
});

test("summary counts new, due, learning and strong cards", () => {
  let store = H.emptyStore();
  for (let i = 0; i < 3; i++) store = H.grade(store, "a", "knew", at(2026, 10, 1 + i * 10)); // box 3
  store = H.grade(store, "b", "knew", at(2026, 11, 30)); // box 1, due Dec 1
  const s = H.summary(cards, store, NOW);
  assert.deepStrictEqual(s, { total: 4, due: 2, fresh: 2, learning: 1, strong: 1 });
});

test("nextDueDay finds the first day with cards coming back", () => {
  let store = H.grade(H.emptyStore(), "a", "knew", NOW);
  store = H.grade(store, "b", "knew", NOW);
  const next = H.nextDueDay(cards, store, NOW);
  assert.strictEqual(next.count, 2);
  assert.strictEqual(next.at, at(2026, 12, 3, 0));
  assert.strictEqual(H.nextDueDay(cards, H.emptyStore(), NOW), null);
});

test("studyDays counts today and the days in a row", () => {
  let store = H.emptyStore();
  for (const d of [29, 30]) store = H.grade(store, "a", "knew", at(2026, 11, d));
  store = H.grade(store, "b", "knew", at(2026, 12, 1));
  assert.deepStrictEqual(H.studyDays(store, at(2026, 12, 2, 8)), { today: 0, streak: 3 });
  store = H.grade(store, "c", "knew", at(2026, 12, 2, 8));
  assert.deepStrictEqual(H.studyDays(store, at(2026, 12, 2, 9)), { today: 1, streak: 4 });
  assert.deepStrictEqual(H.studyDays(store, at(2026, 12, 5)), { today: 0, streak: 0 });
});

test("renderInline keeps code, bold and safe links, and escapes everything else", () => {
  assert.strictEqual(H.renderInline("Use `a < b` and **bold**"), "Use <code>a &lt; b</code> and <strong>bold</strong>");
  assert.strictEqual(H.renderInline("<script>alert(1)</script>"), "&lt;script&gt;alert(1)&lt;/script&gt;");
  assert.strictEqual(H.renderInline("[x](viewer.html?note=learn/a/b)"), '<a href="viewer.html?note=learn/a/b">x</a>');
  assert.ok(!H.renderInline("[x](javascript:alert(1))").includes("<a"));
  assert.strictEqual(H.renderInline("`<b>`"), "<code>&lt;b&gt;</code>");
});
