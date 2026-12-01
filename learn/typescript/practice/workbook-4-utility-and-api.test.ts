import test from "node:test";
import assert from "node:assert";
// @ts-ignore plain .mjs helpers
import { typecheck } from "./_typecheck.mjs";
// @ts-ignore plain .mjs helpers
import { checkSnippet } from "./_snippet.mjs";
import { fetchTyped, getProp, pluck, unwrapOr, updateTodo, type Fetcher } from "./workbook-4-utility-and-api.ts";

test("the file compiles under strict mode", () => {
  assert.deepStrictEqual(typecheck("workbook-4-utility-and-api.ts").errors, []);
});

test("task 13: updateTodo returns a new object and keeps the old one", () => {
  const old = { id: 1, title: "a", done: false };
  const next = updateTodo(old, { done: true, note: "n" });
  assert.deepStrictEqual(next, { id: 1, title: "a", done: true, note: "n" });
  assert.deepStrictEqual(old, { id: 1, title: "a", done: false });
  assert.notStrictEqual(next, old);
  assert.deepStrictEqual(updateTodo(old, {}), old);
});

test("task 13: TodoChanges allows some fields and never the id", () => {
  const result = checkSnippet(
    "_tmp-w4-changes.ts",
    `import type { TodoChanges } from "./workbook-4-utility-and-api.ts";
export const a: TodoChanges = { done: true };
export const b: TodoChanges = {};
export const c: TodoChanges = { title: "x", note: "y" };
// @ts-expect-error the id cannot change
export const d: TodoChanges = { id: 3 };
// @ts-expect-error title must be a string
export const e: TodoChanges = { title: 5 };
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 14: unwrapOr", () => {
  assert.strictEqual(unwrapOr({ data: 5, error: null }, 1), 5);
  assert.strictEqual(unwrapOr({ data: null, error: "x" }, 7), 7);
  assert.strictEqual(unwrapOr({ data: 0, error: null }, 7), 0);
  assert.strictEqual(unwrapOr({ data: "", error: null }, "fallback"), "");
  assert.strictEqual(unwrapOr({ data: false, error: null }, true), false);
});

test("task 14: ApiResponse has data or an error, never both", () => {
  const result = checkSnippet(
    "_tmp-w4-response.ts",
    `import type { ApiResponse } from "./workbook-4-utility-and-api.ts";
export const ok: ApiResponse<number> = { data: 1, error: null };
export const bad: ApiResponse<number> = { data: null, error: "x" };
// @ts-expect-error both set
export const both: ApiResponse<number> = { data: 1, error: "x" };
// @ts-expect-error neither set
export const none: ApiResponse<number> = { data: null, error: null };
export function f(r: ApiResponse<number>): number {
  if (r.error === null) return r.data;
  return -1;
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 15: getProp and pluck", () => {
  assert.strictEqual(getProp({ a: 1, b: "x" }, "b"), "x");
  assert.deepStrictEqual(pluck([{ n: "a" }, { n: "b" }], "n"), ["a", "b"]);
  assert.deepStrictEqual(pluck([], "n" as never), []);
});

test("task 15: the key must exist and the type follows the key", () => {
  const result = checkSnippet(
    "_tmp-w4-getprop.ts",
    `import { getProp, pluck } from "./workbook-4-utility-and-api.ts";
const obj = { a: 1, b: "x" };
export const n: number = getProp(obj, "a");
export const s: string = getProp(obj, "b");
// @ts-expect-error a is a number
export const wrong: string = getProp(obj, "a");
// @ts-expect-error c is not a key of obj
export const missing = getProp(obj, "c");
export const names: string[] = pluck([{ name: "A" }], "name");
// @ts-expect-error nope is not a key
export const bad = pluck([{ name: "A" }], "nope");
`
  );
  assert.deepStrictEqual(result.errors, []);
});

function fakeFetcher(ok: boolean, status: number, body: unknown): Fetcher {
  return async () => ({ ok, status, json: async () => body });
}

test("task 16: fetchTyped parses the body", async () => {
  const value = await fetchTyped("/n", (d) => Number(d), fakeFetcher(true, 200, "42"));
  assert.strictEqual(value, 42);
});

test("task 16: fetchTyped passes the url to the fetcher", async () => {
  const seen: string[] = [];
  const fetcher: Fetcher = async (url) => {
    seen.push(url);
    return { ok: true, status: 200, json: async () => 1 };
  };
  await fetchTyped("/users/1", (d) => d, fetcher);
  assert.deepStrictEqual(seen, ["/users/1"]);
});

test("task 16: fetchTyped throws on a bad status and does not parse", async () => {
  let parsed = false;
  await assert.rejects(
    fetchTyped("/x", (d) => { parsed = true; return d; }, fakeFetcher(false, 404, null)),
    /HTTP 404/
  );
  assert.strictEqual(parsed, false);
});

test("task 16: fetchTyped lets a bad parse fail", async () => {
  const parse = (d: unknown): number => {
    if (typeof d !== "number") throw new Error("not a number");
    return d;
  };
  await assert.rejects(fetchTyped("/x", parse, fakeFetcher(true, 200, "oops")), /not a number/);
});

test("task 16: T comes from parse", () => {
  const result = checkSnippet(
    "_tmp-w4-fetch.ts",
    `import { fetchTyped, type Fetcher } from "./workbook-4-utility-and-api.ts";
declare const f: Fetcher;
export const p: Promise<number> = fetchTyped("/x", (d) => Number(d), f);
// @ts-expect-error the promise holds a number, not a string
export const q: Promise<string> = fetchTyped("/x", (d) => Number(d), f);
`
  );
  assert.deepStrictEqual(result.errors, []);
});
