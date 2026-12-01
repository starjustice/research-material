import test from "node:test";
import assert from "node:assert";
// @ts-ignore plain .mjs helpers
import { typecheck } from "./_typecheck.mjs";
// @ts-ignore plain .mjs helpers
import { checkSnippet } from "./_snippet.mjs";
import { getEmail, indexById, minMax } from "./workbook-1-shapes.ts";

test("the file compiles under strict mode", () => {
  assert.deepStrictEqual(typecheck("workbook-1-shapes.ts").errors, []);
});

test("task 1: Role and User accept good values and reject bad ones", () => {
  const result = checkSnippet(
    "_tmp-w1-types.ts",
    `import type { User } from "./workbook-1-shapes.ts";
export const a: User = { id: 1, name: "Ana", role: "admin" };
export const b: User = { id: 2, name: "Ben", role: "guest", email: "b@x.io" };
// @ts-expect-error owner is not a role
export const c: User = { id: 3, name: "Cy", role: "owner" };
// @ts-expect-error id is required
export const d: User = { name: "Di", role: "member" };
// @ts-expect-error email must be a string
export const e: User = { id: 5, name: "Ed", role: "member", email: 5 };
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 2: getEmail", () => {
  assert.strictEqual(getEmail({ id: 1, name: "A", role: "admin", email: "a@x.io" } as any), "a@x.io");
  assert.strictEqual(getEmail({ id: 1, name: "A", role: "admin" } as any), "no email");
  assert.strictEqual(getEmail({ id: 1, name: "A", role: "admin", email: "" } as any), "");
});

test("task 3: indexById, the later user wins", () => {
  const ana = { id: 1, name: "Ana", role: "admin" } as any;
  const ben = { id: 2, name: "Ben", role: "member" } as any;
  const ana2 = { id: 1, name: "Ana 2", role: "guest" } as any;
  const index = indexById([ana, ben, ana2]);
  assert.strictEqual(index[1], ana2);
  assert.strictEqual(index[2], ben);
  assert.deepStrictEqual(Object.keys(index).sort(), ["1", "2"]);
  assert.deepStrictEqual(indexById([]), {});
});

test("task 4: minMax", () => {
  assert.deepStrictEqual(minMax([3, 1, 9, -2, 4]), [-2, 9]);
  assert.deepStrictEqual(minMax([7]), [7, 7]);
  assert.throws(() => minMax([]), /empty list/);
});

test("task 4: the result is a readonly tuple", () => {
  const result = checkSnippet(
    "_tmp-w1-tuple.ts",
    `import { minMax } from "./workbook-1-shapes.ts";
const r = minMax([1, 2]);
const low: number = r[0];
// @ts-expect-error a readonly tuple cannot be changed
r[0] = 5;
// @ts-expect-error a tuple of two has no third item
const third = r[2];
export { low, third };
`
  );
  assert.deepStrictEqual(result.errors, []);
});
