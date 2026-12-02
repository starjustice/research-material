import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
// @ts-ignore plain .mjs helpers
import { typecheck } from "./_typecheck.mjs";
// @ts-ignore plain .mjs helpers
import { checkSnippet } from "./_snippet.mjs";
import {
  describeValue,
  errorMessage,
  fail,
  firstDefined,
  parseJson,
  readName,
  tryParse,
} from "./07-any-unknown-and-never.ts";

const here = path.dirname(fileURLToPath(import.meta.url));

test("the file compiles under strict mode", () => {
  assert.deepStrictEqual(typecheck("07-any-unknown-and-never.ts").errors, []);
});

test("the file does not use any or as (comments and text in quotes do not count)", () => {
  const source = fs.readFileSync(path.join(here, "07-any-unknown-and-never.ts"), "utf8");
  const code = source
    .replace(/\/\/.*$/gm, "")
    .replace(/"[^"\n]*"/g, '""')
    .replace(/'[^'\n]*'/g, "''");
  assert.ok(!/\bany\b/.test(code), "the word any is in your code");
  assert.ok(!/\bas\b/.test(code), "the word as is in your code");
  assert.ok(!/\w!(\.|\)|;|,)/.test(code), "a ! (non null assertion) is in your code");
});

test("task 1: parseJson returns the parsed value", () => {
  assert.deepStrictEqual(parseJson('{"a":[1,2]}'), { a: [1, 2] });
  assert.strictEqual(parseJson("5"), 5);
  assert.throws(() => parseJson("{oops"), SyntaxError);
});

test("task 1: the result of parseJson is unknown, so using it before a check is an error", () => {
  const result = checkSnippet(
    "_tmp-07-unknown.ts",
    `import { parseJson } from "./07-any-unknown-and-never.ts";
const value = parseJson("{}");
// @ts-expect-error an unknown value has no properties yet
value.name;
// @ts-expect-error an unknown value is not a string yet
const s: string = value;
const ok: unknown = value;
if (typeof value === "object" && value !== null) {
  const o: object = value;
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 2: describeValue", () => {
  assert.strictEqual(describeValue("hi"), "text: hi");
  assert.strictEqual(describeValue(""), "text: ");
  assert.strictEqual(describeValue(0), "number: 0");
  assert.strictEqual(describeValue(4.5), "number: 4.5");
  assert.strictEqual(describeValue(null), "null");
  assert.strictEqual(describeValue([1, 2, 3]), "list of 3");
  assert.strictEqual(describeValue([]), "list of 0");
  assert.strictEqual(describeValue(undefined), "something else");
  assert.strictEqual(describeValue({ a: 1 }), "something else");
  assert.strictEqual(describeValue(true), "something else");
});

test("task 3: errorMessage", () => {
  assert.strictEqual(errorMessage(new Error("boom")), "boom");
  assert.strictEqual(errorMessage(new TypeError("bad type")), "bad type");
  assert.strictEqual(errorMessage("plain text"), "plain text");
  assert.strictEqual(errorMessage(42), "unknown error");
  assert.strictEqual(errorMessage(null), "unknown error");
  assert.strictEqual(errorMessage({ message: "looks like an error" }), "unknown error");
});

test("task 4: tryParse never throws", () => {
  assert.deepStrictEqual(tryParse('{"a":1}'), { ok: true, value: { a: 1 } });
  assert.deepStrictEqual(tryParse("null"), { ok: true, value: null });
  const bad = tryParse("{oops");
  assert.strictEqual(bad.ok, false);
  if (!bad.ok) assert.match(bad.message, /JSON/);
});

test("task 5: readName", () => {
  assert.strictEqual(readName({ name: "Ana", age: 3 }), "Ana");
  assert.strictEqual(readName({ name: "" }), "");
  assert.strictEqual(readName({ name: 5 }), undefined);
  assert.strictEqual(readName({ title: "Boss" }), undefined);
  assert.strictEqual(readName(null), undefined);
  assert.strictEqual(readName("Ana"), undefined);
  assert.strictEqual(readName(undefined), undefined);
  assert.strictEqual(readName([]), undefined);
});

test("task 6: fail throws the message", () => {
  assert.throws(() => fail("stop"), /^Error: stop$/);
});

test("task 6: fail has the return type never, so the compiler knows the code after it is not reached", () => {
  const result = checkSnippet(
    "_tmp-07-never.ts",
    `import { fail } from "./07-any-unknown-and-never.ts";
const n: never = fail("x");
function need(s: string | undefined): number {
  if (s === undefined) fail("missing");
  return s.length;
}
// @ts-expect-error fail needs a text
fail(5);
need("abc");
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 7: firstDefined", () => {
  assert.strictEqual(firstDefined("a", "b"), "a");
  assert.strictEqual(firstDefined(undefined, "b"), "b");
  assert.strictEqual(firstDefined("", "b"), "");
  assert.strictEqual(firstDefined("a", undefined), "a");
  assert.throws(() => firstDefined(undefined, undefined), /^Error: both are missing$/);
});

test("wrong uses are still rejected by the types", () => {
  const result = checkSnippet(
    "_tmp-07-wrong.ts",
    `import { describeValue, errorMessage, firstDefined, readName, tryParse } from "./07-any-unknown-and-never.ts";
// @ts-expect-error a number is not a string or undefined
firstDefined(1, "b");
// @ts-expect-error the second argument is missing
firstDefined("a");
describeValue(Symbol("any value is allowed"));
errorMessage(undefined);
readName(12);
const r = tryParse("{}");
// @ts-expect-error value exists only when ok is true
r.value;
if (r.ok) {
  // @ts-expect-error value is unknown, not a number
  const n: number = r.value;
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});
