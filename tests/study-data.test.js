const test = require("node:test");
const assert = require("node:assert");
const D = require("../study-data.js");

const DAY = D.DAY;
const NOW = Date.UTC(2026, 11, 2, 9, 0, 0);
const first = D.ITEMS[0].id;
const second = D.ITEMS[1].id;
const empty = () => D.normalizeState(null);

test("every topic belongs to a track and has a title and a description", () => {
  const tracks = new Set(D.TRACKS.map(t => t.id));
  const ids = new Set();
  for (const i of D.ITEMS) {
    assert.ok(tracks.has(i.track), i.id + " has an unknown track");
    assert.ok(i.title && i.desc, i.id + " needs a title and a description");
    assert.ok(!ids.has(i.id), "two topics share the id " + i.id);
    ids.add(i.id);
  }
});

test("nothing is due before a topic is explained", () => {
  assert.deepStrictEqual(D.dueTopics(empty(), NOW), []);
});

test("a topic explained 2 days ago is due for the day 1 step, and 3 days ago for the same step until it is ticked", () => {
  const s = empty();
  s.loop[first] = { e: NOW - 2 * DAY };
  let due = D.dueTopics(s, NOW);
  assert.strictEqual(due.length, 1);
  assert.strictEqual(due[0].i.id, first);
  assert.match(due[0].why, /Redraw/);
  s.loop[first].r1 = NOW - DAY;
  assert.deepStrictEqual(D.dueTopics(s, NOW), []); // the next step (day 3) is not due yet
  s.loop[first].e = NOW - 3 * DAY;
  due = D.dueTopics(s, NOW);
  assert.match(due[0].why, /day 3/);
});

test("a topic marked hard is always due", () => {
  const s = empty();
  s.review[second] = 1;
  const due = D.dueTopics(s, NOW);
  assert.strictEqual(due[0].i.id, second);
  assert.match(due[0].why, /hard/);
});

test("nextTopic starts at the last opened topic and skips done ones", () => {
  const s = empty();
  assert.strictEqual(D.nextTopic(s).id, first);
  s.done[first] = 1;
  assert.strictEqual(D.nextTopic(s).id, second);
  s.last = D.ITEMS[5].id;
  assert.strictEqual(D.nextTopic(s).id, D.ITEMS[5].id);
  D.ITEMS.forEach(i => { s.done[i.id] = 1; });
  assert.strictEqual(D.nextTopic(s), null);
});

test("normalizeState always returns the four parts", () => {
  assert.deepStrictEqual(D.normalizeState({ done: { a: 1 } }), { done: { a: 1 }, checks: {}, last: null, loop: {}, review: {} });
});
