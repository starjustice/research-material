import test from "node:test";
import assert from "node:assert";
// @ts-ignore plain .mjs helpers
import { typecheck } from "./_typecheck.mjs";
// @ts-ignore plain .mjs helpers
import { checkSnippet } from "./_snippet.mjs";
import { fail, lastOf, longest, mapResult, ok, sortBy, unwrapOr } from "./05-generics.ts";

test("the file compiles under strict mode", () => {
  assert.deepStrictEqual(typecheck("05-generics.ts").errors, []);
});

test("task 1: lastOf gives the last item or undefined", () => {
  assert.strictEqual(lastOf([5, 6, 7]), 7);
  assert.strictEqual(lastOf(["a"]), "a");
  assert.strictEqual(lastOf([]), undefined);
  assert.strictEqual(lastOf([0]), 0);
});

test("task 1: the result keeps the item type and includes undefined", () => {
  const result = checkSnippet(
    "_tmp-05-last.ts",
    `import { lastOf } from "./05-generics.ts";
export const a: number | undefined = lastOf([1, 2]);
export const b: string | undefined = lastOf(["x"]);
// @ts-expect-error the result can be undefined
export const c: number = lastOf([1, 2]);
// @ts-expect-error a number is not a string
export const d: string | undefined = lastOf([1, 2]);
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 2: longest returns the longer one, the first one on a tie", () => {
  assert.strictEqual(longest("ab", "c"), "ab");
  assert.strictEqual(longest("a", "bcd"), "bcd");
  assert.strictEqual(longest("ab", "cd"), "ab");
  const short = [1];
  const long = [1, 2, 3];
  assert.strictEqual(longest(short, long), long);
});

test("task 2: only things with a length are allowed, and the type is kept", () => {
  const result = checkSnippet(
    "_tmp-05-longest.ts",
    `import { longest } from "./05-generics.ts";
export const s: string = longest("ab", "c");
export const n: number[] = longest([1, 2], [3]);
// @ts-expect-error a number has no length
longest(1, 2);
// @ts-expect-error a plain object has no length
longest({ a: 1 }, { b: 2 });
// @ts-expect-error the result is a number array, not a string
export const wrong: string = longest([1, 2], [3]);
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 3: sortBy sorts a copy, smallest first", () => {
  const users = [
    { id: 1, name: "Cy", age: 40 },
    { id: 2, name: "Ana", age: 25 },
    { id: 3, name: "Bo", age: 31 },
  ];
  assert.deepStrictEqual(sortBy(users, "age").map((u) => u.id), [2, 3, 1]);
  assert.deepStrictEqual(sortBy(users, "name").map((u) => u.id), [2, 3, 1]);
  assert.deepStrictEqual(users.map((u) => u.id), [1, 2, 3]);
  assert.deepStrictEqual(sortBy([] as { a: number }[], "a"), []);
});

test("task 3: the key must be a real key of the item", () => {
  const result = checkSnippet(
    "_tmp-05-sortby.ts",
    `import { sortBy } from "./05-generics.ts";
type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: "Ana" }];
export const a: User[] = sortBy(users, "name");
export const b: User[] = sortBy(users, "id");
// @ts-expect-error there is no key called nmae
sortBy(users, "nmae");
// @ts-expect-error the result is a list of users, not numbers
export const c: number[] = sortBy(users, "id");
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 4: ok and fail build an ApiResult", () => {
  assert.deepStrictEqual(ok(5), { ok: true, data: 5 });
  assert.deepStrictEqual(ok("x"), { ok: true, data: "x" });
  assert.deepStrictEqual(fail("boom"), { ok: false, error: "boom" });
});

test("task 4: ApiResult<T> holds data of type T or an error text", () => {
  const result = checkSnippet(
    "_tmp-05-apiresult.ts",
    `import { fail, ok, type ApiResult } from "./05-generics.ts";
export const a: ApiResult<number> = { ok: true, data: 1 };
export const b: ApiResult<string> = { ok: false, error: "x" };
export const c: ApiResult<number> = ok(1);
export const d: ApiResult<string> = fail("x");
// @ts-expect-error data must be a number
export const e: ApiResult<number> = { ok: true, data: "1" };
// @ts-expect-error an error result has no data
export const f: ApiResult<number> = { ok: false, error: "x", data: 1 };
// @ts-expect-error ApiResult needs its type argument
export const g: ApiResult = ok(1);
export function read(r: ApiResult<number>): number {
  if (r.ok) {
    return r.data;
  }
  return r.error.length;
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 5: mapResult changes the data and keeps the error", () => {
  assert.deepStrictEqual(mapResult(ok(2), (n) => n * 10), { ok: true, data: 20 });
  assert.deepStrictEqual(mapResult(ok("abc"), (s) => s.length), { ok: true, data: 3 });
  assert.deepStrictEqual(mapResult(fail("boom"), (n: number) => n + 1), { ok: false, error: "boom" });
  let calls = 0;
  mapResult(fail("boom"), (n: number) => {
    calls++;
    return n;
  });
  assert.strictEqual(calls, 0);
});

test("task 5: the result type follows what fn returns", () => {
  const result = checkSnippet(
    "_tmp-05-map.ts",
    `import { mapResult, ok, type ApiResult } from "./05-generics.ts";
export const a: ApiResult<number> = mapResult(ok("x"), (s) => s.length);
// @ts-expect-error fn returns numbers, not strings
export const b: ApiResult<string> = mapResult(ok("x"), (s) => s.length);
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 6: unwrapOr gives the data or the fallback", () => {
  assert.strictEqual(unwrapOr(ok(5), 0), 5);
  assert.strictEqual(unwrapOr(ok(0), 9), 0);
  assert.strictEqual(unwrapOr(fail("boom"), 9), 9);
  assert.strictEqual(unwrapOr(fail("boom"), "none"), "none");
});

test("task 6: the fallback must have the same type as the data", () => {
  const result = checkSnippet(
    "_tmp-05-unwrap.ts",
    `import { ok, unwrapOr } from "./05-generics.ts";
export const n: number = unwrapOr(ok(5), 0);
// @ts-expect-error the fallback is a string, the data is a number
export const bad: number = unwrapOr(ok(5), "none");
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 7: Page<T, Cursor = string> has a default type parameter", () => {
  const result = checkSnippet(
    "_tmp-05-page.ts",
    `import type { Page } from "./05-generics.ts";
export const a: Page<number> = { items: [1], next: "abc" };
export const b: Page<number> = { items: [], next: null };
export const c: Page<number, number> = { items: [], next: 3 };
// @ts-expect-error the default cursor is a string
export const d: Page<number> = { items: [], next: 3 };
// @ts-expect-error Page needs at least the item type
export const e: Page = { items: [], next: null };
// @ts-expect-error items must be numbers
export const f: Page<number> = { items: ["x"], next: null };
`
  );
  assert.deepStrictEqual(result.errors, []);
});
