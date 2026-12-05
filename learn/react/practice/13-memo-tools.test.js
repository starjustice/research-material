const test = require("node:test");
const assert = require("node:assert");
const { shallowEqual, memoOne, visibleRange } = require("./13-memo-tools");

// ---------- Task 1: shallowEqual ----------

test("same values: equal", () => {
  assert.strictEqual(shallowEqual({ a: 1, b: "x" }, { a: 1, b: "x" }), true);
});

test("a new function or object each time: not equal", () => {
  assert.strictEqual(shallowEqual({ onPick: () => {} }, { onPick: () => {} }), false);
  assert.strictEqual(shallowEqual({ style: { padding: 8 } }, { style: { padding: 8 } }), false);
});

test("the same function or object: equal", () => {
  const onPick = () => {};
  const style = { padding: 8 };
  assert.strictEqual(shallowEqual({ onPick, style }, { onPick, style }), true);
});

test("a different number of keys, or different keys: not equal", () => {
  assert.strictEqual(shallowEqual({ a: 1 }, { a: 1, b: 2 }), false);
  assert.strictEqual(shallowEqual({ a: 1, b: undefined }, { a: 1, c: undefined }), false);
});

test("Object.is rules: NaN equals NaN, 0 and -0 differ", () => {
  assert.strictEqual(shallowEqual({ n: NaN }, { n: NaN }), true);
  assert.strictEqual(shallowEqual({ n: 0 }, { n: -0 }), false);
});

// ---------- Task 2: memoOne ----------

test("runs once for the same arguments", () => {
  let runs = 0;
  const filter = memoOne((list, q) => { runs++; return list.filter((x) => x.includes(q)); });
  const list = ["ann", "ben", "anna"];
  const r1 = filter(list, "an");
  const r2 = filter(list, "an");
  assert.deepStrictEqual(r1, ["ann", "anna"]);
  assert.strictEqual(r1, r2);
  assert.strictEqual(runs, 1);
});

test("runs again when an argument changes", () => {
  let runs = 0;
  const double = memoOne((n) => { runs++; return n * 2; });
  assert.strictEqual(double(2), 4);
  assert.strictEqual(double(3), 6);
  assert.strictEqual(double(3), 6);
  assert.strictEqual(runs, 2);
});

test("a new array with the same items counts as changed", () => {
  let runs = 0;
  const count = memoOne((list) => { runs++; return list.length; });
  count([1, 2]);
  count([1, 2]);
  assert.strictEqual(runs, 2);
});

test("remembers an undefined result too", () => {
  let runs = 0;
  const nothing = memoOne(() => { runs++; return undefined; });
  nothing(1);
  nothing(1);
  assert.strictEqual(runs, 1);
});

// ---------- Task 3: visibleRange ----------

test("top of a 10,000 row list: 15 rows seen, plus overscan below", () => {
  assert.deepStrictEqual(visibleRange(0, 600, 40, 10000, 3), { first: 0, last: 17 });
});

test("scrolled to the middle: overscan on both sides", () => {
  assert.deepStrictEqual(visibleRange(4000, 600, 40, 10000, 2), { first: 98, last: 116 });
});

test("a row cut in half at the edges still counts", () => {
  assert.deepStrictEqual(visibleRange(20, 100, 40, 1000, 0), { first: 0, last: 2 });
});

test("never past the end of the list", () => {
  assert.deepStrictEqual(visibleRange(399400, 600, 40, 10000, 3), { first: 9982, last: 9999 });
  assert.deepStrictEqual(visibleRange(0, 600, 40, 5, 3), { first: 0, last: 4 });
});

test("an empty list draws nothing", () => {
  assert.deepStrictEqual(visibleRange(0, 600, 40, 0, 3), { first: 0, last: -1 });
});
