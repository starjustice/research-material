import test from "node:test";
import assert from "node:assert";
import { makeGetItemLayout, rowsThatChange, priceFormatter } from "./25-list-helpers.mjs";

// ---------- Task 1: makeGetItemLayout ----------

test("rows of 72: row i starts at 72 * i", () => {
  const layout = makeGetItemLayout(72);
  assert.deepStrictEqual(layout(null, 0), { length: 72, offset: 0, index: 0 });
  assert.deepStrictEqual(layout(null, 10), { length: 72, offset: 720, index: 10 });
});

test("a separator adds to the offset but not to the length", () => {
  const layout = makeGetItemLayout(72, 1);
  assert.deepStrictEqual(layout([], 0), { length: 72, offset: 0, index: 0 });
  assert.deepStrictEqual(layout([], 3), { length: 72, offset: 219, index: 3 });
});

test("row 500 is found without looking at the data", () => {
  const layout = makeGetItemLayout(50);
  assert.strictEqual(layout(undefined, 500).offset, 25000);
});

// ---------- Task 2: rowsThatChange ----------

const ids = ["1", "2", "3", "4", "5", "6"];

test("moving the selection changes only the old and the new row", () => {
  assert.deepStrictEqual(rowsThatChange(ids, "2", "5"), ["2", "5"]);
});

test("first selection changes one row, clearing it changes one row", () => {
  assert.deepStrictEqual(rowsThatChange(ids, null, "4"), ["4"]);
  assert.deepStrictEqual(rowsThatChange(ids, "4", null), ["4"]);
});

test("tapping the same row again changes nothing", () => {
  assert.deepStrictEqual(rowsThatChange(ids, "3", "3"), []);
});

test("a selected id that is not on screen does not count", () => {
  assert.deepStrictEqual(rowsThatChange(ids, "99", "2"), ["2"]);
});

// ---------- Task 3: priceFormatter ----------

test("formats like a fresh Intl.NumberFormat", () => {
  const fresh = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" });
  assert.strictEqual(priceFormatter("id-ID", "IDR").format(150000), fresh.format(150000));
});

test("the same arguments give the very same formatter", () => {
  assert.ok(priceFormatter("id-ID", "IDR") instanceof Intl.NumberFormat);
  assert.strictEqual(priceFormatter("id-ID", "IDR"), priceFormatter("id-ID", "IDR"));
});

test("different arguments give different formatters", () => {
  assert.notStrictEqual(priceFormatter("id-ID", "IDR"), priceFormatter("en-AU", "AUD"));
  const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
  assert.strictEqual(priceFormatter("en-AU", "AUD").format(9.5), aud.format(9.5));
});
