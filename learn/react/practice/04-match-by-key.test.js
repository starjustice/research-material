const test = require("node:test");
const assert = require("node:assert");
const { matchByKey, carryState } = require("./04-match-by-key");

// ---------- Task 1: matchByKey ----------

test("nothing changed: every key is kept", () => {
  assert.deepStrictEqual(matchByKey(["a", "b"], ["a", "b"]), { kept: ["a", "b"], added: [], removed: [] });
});

test("delete the first item: it is removed, the rest are kept", () => {
  assert.deepStrictEqual(matchByKey(["a", "b", "c"], ["b", "c"]), { kept: ["b", "c"], added: [], removed: ["a"] });
});

test("insert at the top: the new key is added, the old ones are kept", () => {
  assert.deepStrictEqual(matchByKey(["a", "b"], ["z", "a", "b"]), { kept: ["a", "b"], added: ["z"], removed: [] });
});

test("reorder: all kept, in the new order, nothing added or removed", () => {
  assert.deepStrictEqual(matchByKey(["a", "b", "c"], ["c", "b", "a"]), { kept: ["c", "b", "a"], added: [], removed: [] });
});

test("a mix of kept, added and removed", () => {
  assert.deepStrictEqual(matchByKey(["a", "b", "c"], ["c", "d", "a"]), { kept: ["c", "a"], added: ["d"], removed: ["b"] });
});

test("empty lists work", () => {
  assert.deepStrictEqual(matchByKey([], []), { kept: [], added: [], removed: [] });
  assert.deepStrictEqual(matchByKey([], ["a"]), { kept: [], added: ["a"], removed: [] });
  assert.deepStrictEqual(matchByKey(["a"], []), { kept: [], added: [], removed: ["a"] });
});

test("the same key twice in one list throws", () => {
  assert.throws(() => matchByKey(["a", "a"], ["a"]), /duplicate/i);
  assert.throws(() => matchByKey(["a"], ["b", "b"]), /duplicate/i);
});

test("index keys: deleting the first row looks like 'the last row was removed'", () => {
  // Rows Ann, Ben, Cleo with index keys 0, 1, 2. Ann is deleted.
  // The new list is Ben, Cleo with index keys 0, 1.
  assert.deepStrictEqual(matchByKey([0, 1, 2], [0, 1]), { kept: [0, 1], added: [], removed: [2] });
});

// ---------- Task 2: carryState ----------

test("id keys: typed text follows the item when the first row is deleted", () => {
  const old = [{ key: "ann", state: "hello" }, { key: "ben", state: "" }, { key: "cleo", state: "" }];
  const next = carryState(old, [{ key: "ben" }, { key: "cleo" }]);
  assert.deepStrictEqual(next, [{ key: "ben", state: "" }, { key: "cleo", state: "" }]);
});

test("id keys: typed text follows the item when the list is reversed", () => {
  const old = [{ key: "ann", state: "hello" }, { key: "ben", state: "" }];
  const next = carryState(old, [{ key: "ben" }, { key: "ann" }]);
  assert.deepStrictEqual(next, [{ key: "ben", state: "" }, { key: "ann", state: "hello" }]);
});

test("a row with a new key starts with empty state", () => {
  const old = [{ key: "ann", state: "hello" }];
  const next = carryState(old, [{ key: "zed" }, { key: "ann" }]);
  assert.deepStrictEqual(next, [{ key: "zed", state: "" }, { key: "ann", state: "hello" }]);
});

test("index keys: the text stays in slot 0 and lands on the wrong person (the bug)", () => {
  // Slot 0 was Ann with "hello". Ann is deleted, so slot 0 is now Ben.
  // The key is the index, so the text stays in slot 0.
  const old = [{ key: 0, state: "hello" }, { key: 1, state: "" }, { key: 2, state: "" }];
  const next = carryState(old, [{ key: 0 }, { key: 1 }]);
  assert.strictEqual(next[0].state, "hello", "Ben's row now shows Ann's text");
});

test("it does not change the input lists", () => {
  const old = [{ key: "a", state: "x" }];
  const newRows = [{ key: "a" }];
  carryState(old, newRows);
  assert.deepStrictEqual(old, [{ key: "a", state: "x" }]);
  assert.deepStrictEqual(newRows, [{ key: "a" }]);
});
