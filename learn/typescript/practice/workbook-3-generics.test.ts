import test from "node:test";
import assert from "node:assert";
// @ts-ignore plain .mjs helpers
import { typecheck } from "./_typecheck.mjs";
// @ts-ignore plain .mjs helpers
import { checkSnippet } from "./_snippet.mjs";
import { first, groupBy, mapValues, Stack } from "./workbook-3-generics.ts";

test("the file compiles under strict mode", () => {
  assert.deepStrictEqual(typecheck("workbook-3-generics.ts").errors, []);
});

test("task 9: first", () => {
  assert.strictEqual(first([5, 6]), 5);
  assert.strictEqual(first([]), undefined);
  assert.strictEqual(first([0]), 0);
});

test("task 9: the type keeps the item type and includes undefined", () => {
  const result = checkSnippet(
    "_tmp-w3-first.ts",
    `import { first } from "./workbook-3-generics.ts";
export const a: number | undefined = first([1, 2]);
export const b: string | undefined = first(["x"]);
// @ts-expect-error the result can be undefined
export const c: number = first([1, 2]);
// @ts-expect-error a number is not a string
export const d: string | undefined = first([1, 2]);
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 10: mapValues", () => {
  assert.deepStrictEqual(mapValues({ a: "xx", b: "y" }, (s) => s.length), { a: 2, b: 1 });
  assert.deepStrictEqual(mapValues({}, (s: string) => s), {});
  const input = { a: 1 };
  mapValues(input, (n) => n + 1);
  assert.deepStrictEqual(input, { a: 1 });
});

test("task 10: the result type follows what fn returns", () => {
  const result = checkSnippet(
    "_tmp-w3-map.ts",
    `import { mapValues } from "./workbook-3-generics.ts";
export const ok: Record<string, number> = mapValues({ a: "x" }, (s) => s.length);
// @ts-expect-error fn returns numbers, not strings
export const bad: Record<string, string> = mapValues({ a: "x" }, (s) => s.length);
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 11: groupBy", () => {
  assert.deepStrictEqual(groupBy(["a", "bb", "cc"], (s) => s.length), { 1: ["a"], 2: ["bb", "cc"] });
  assert.deepStrictEqual(groupBy([], (s: string) => s), {});
  assert.deepStrictEqual(groupBy([1, 2, 3, 4], (n) => (n % 2 === 0 ? "even" : "odd")), {
    odd: [1, 3],
    even: [2, 4],
  });
});

test("task 11: a missing key is undefined in the type", () => {
  const result = checkSnippet(
    "_tmp-w3-group.ts",
    `import { groupBy } from "./workbook-3-generics.ts";
const g = groupBy(["a", "bb"], (s) => s.length);
export const list: string[] | undefined = g[1];
// @ts-expect-error g[1] may be undefined
export const sure: string[] = g[1];
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 12: Stack", () => {
  const s = new Stack<number>();
  assert.strictEqual(s.size, 0);
  assert.strictEqual(s.pop(), undefined);
  assert.strictEqual(s.peek(), undefined);
  s.push(1);
  s.push(2);
  assert.strictEqual(s.size, 2);
  assert.strictEqual(s.peek(), 2);
  assert.strictEqual(s.size, 2);
  assert.strictEqual(s.pop(), 2);
  assert.strictEqual(s.pop(), 1);
  assert.strictEqual(s.pop(), undefined);
  assert.strictEqual(s.size, 0);
});

test("task 12: two stacks do not share items", () => {
  const a = new Stack<string>();
  const b = new Stack<string>();
  a.push("x");
  assert.strictEqual(b.size, 0);
});

test("task 12: the stack only accepts its own type, and hides its items", () => {
  const result = checkSnippet(
    "_tmp-w3-stack.ts",
    `import { Stack } from "./workbook-3-generics.ts";
const s = new Stack<number>();
s.push(1);
// @ts-expect-error a string is not a number
s.push("a");
export const top: number | undefined = s.pop();
// @ts-expect-error size is read only
s.size = 3;
`
  );
  assert.deepStrictEqual(result.errors, []);
});
