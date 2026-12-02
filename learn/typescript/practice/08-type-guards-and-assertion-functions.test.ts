import test from "node:test";
import assert from "node:assert";
// @ts-ignore plain .mjs helpers
import { typecheck } from "./_typecheck.mjs";
// @ts-ignore plain .mjs helpers
import { checkSnippet } from "./_snippet.mjs";
import {
  assert as check,
  assertIsUser,
  isDefined,
  isUser,
  namesOf,
  parseUser,
} from "./08-type-guards-and-assertion-functions.ts";

const FILE = "./08-type-guards-and-assertion-functions.ts";

test("the file compiles under strict mode", () => {
  const result = typecheck("08-type-guards-and-assertion-functions.ts");
  assert.deepStrictEqual(result.errors, []);
});

test("task 1: isUser says yes only for the right shape", () => {
  assert.strictEqual(isUser({ name: "Ana", age: 30 }), true);
  assert.strictEqual(isUser({ name: "Ana", age: 0, admin: true }), true);
  assert.strictEqual(isUser(null), false);
  assert.strictEqual(isUser(undefined), false);
  assert.strictEqual(isUser(42), false);
  assert.strictEqual(isUser("Ana"), false);
  assert.strictEqual(isUser([]), false);
  assert.strictEqual(isUser({}), false);
  assert.strictEqual(isUser({ name: "Ana" }), false);
  assert.strictEqual(isUser({ age: 30 }), false);
  assert.strictEqual(isUser({ name: 1, age: 30 }), false);
  assert.strictEqual(isUser({ name: "Ana", age: "30" }), false);
});

test("task 1: the guard narrows unknown to User, and only unknown before the check", () => {
  const result = checkSnippet(
    "_tmp-08-guard.ts",
    `import { isUser } from "${FILE}";
export function f(v: unknown): string {
  // @ts-expect-error v is unknown before the check
  const early = v.name;
  if (isUser(v)) {
    const name: string = v.name;
    const age: number = v.age;
    return name + age + early;
  }
  // @ts-expect-error v is still unknown in the else branch
  return v.name;
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 2: assertIsUser throws for a wrong value and does nothing for a User", () => {
  assert.doesNotThrow(() => assertIsUser({ name: "Ana", age: 30 }));
  assert.throws(() => assertIsUser(null), /^Error: Not a user$/);
  assert.throws(() => assertIsUser({ name: "Ana" }), /^Error: Not a user$/);
  assert.throws(() => assertIsUser("Ana"), /^Error: Not a user$/);
});

test("task 2: after assertIsUser the compiler knows the value is a User", () => {
  const result = checkSnippet(
    "_tmp-08-assert-user.ts",
    `import { assertIsUser } from "${FILE}";
export function f(v: unknown): string {
  // @ts-expect-error v is unknown before the assertion
  const early = v.name;
  assertIsUser(v);
  const name: string = v.name;
  return name + early;
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 3: assert throws for falsy values with your message", () => {
  assert.doesNotThrow(() => check(true, "x"));
  assert.doesNotThrow(() => check("a", "x"));
  assert.doesNotThrow(() => check(1, "x"));
  assert.throws(() => check(false, "boom"), /^Error: boom$/);
  assert.throws(() => check(0, "zero"), /^Error: zero$/);
  assert.throws(() => check(undefined, "missing"), /^Error: missing$/);
});

test("task 3: after assert(cond) the compiler knows the condition is true", () => {
  const result = checkSnippet(
    "_tmp-08-assert-cond.ts",
    `import { assert } from "${FILE}";
export function f(n: number | undefined): string {
  // @ts-expect-error n may be undefined before the assert
  const early = n.toFixed(1);
  assert(n !== undefined, "n is missing");
  return n.toFixed(1) + early;
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 4: isDefined keeps 0, empty text and false", () => {
  assert.strictEqual(isDefined(0), true);
  assert.strictEqual(isDefined(""), true);
  assert.strictEqual(isDefined(false), true);
  assert.strictEqual(isDefined("a"), true);
  assert.strictEqual(isDefined(null), false);
  assert.strictEqual(isDefined(undefined), false);
  assert.deepStrictEqual([0, null, 1, undefined, 2].filter(isDefined), [0, 1, 2]);
});

test("task 4: filter(isDefined) gives T[] to the compiler", () => {
  const result = checkSnippet(
    "_tmp-08-filter.ts",
    `import { isDefined } from "${FILE}";
const words = ["a", undefined, "b", null];
export const ok: string[] = words.filter(isDefined);
// @ts-expect-error the result holds strings, not numbers
export const bad: number[] = words.filter(isDefined);
// @ts-expect-error without the guard the null and undefined stay
export const plain: string[] = words.filter((w): boolean => w !== undefined);
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 5: namesOf skips null and undefined", () => {
  assert.deepStrictEqual(namesOf([]), []);
  assert.deepStrictEqual(
    namesOf([{ name: "Ana", age: 1 }, null, undefined, { name: "Bo", age: 2 }]),
    ["Ana", "Bo"]
  );
});

test("task 6: parseUser checks JSON field by field", () => {
  assert.deepStrictEqual(parseUser('{"name":"Ana","age":30}'), { name: "Ana", age: 30 });
  assert.strictEqual(parseUser('{"name":"Ana"}'), null);
  assert.strictEqual(parseUser('{"name":"Ana","age":"30"}'), null);
  assert.strictEqual(parseUser("null"), null);
  assert.strictEqual(parseUser("[]"), null);
  assert.strictEqual(parseUser("42"), null);
  assert.strictEqual(parseUser("{not json"), null);
  assert.strictEqual(parseUser(""), null);
});

test("task 6: the result must be checked before use", () => {
  const result = checkSnippet(
    "_tmp-08-parse.ts",
    `import { parseUser } from "${FILE}";
const u = parseUser("{}");
// @ts-expect-error u may be null
const early = u.name;
export const name: string = u ? u.name : "nobody";
export { early };
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("a plain boolean helper does not narrow, a guard does", () => {
  const result = checkSnippet(
    "_tmp-08-plain.ts",
    `import { isUser, type User } from "${FILE}";
function plain(v: unknown): boolean {
  return isUser(v);
}
export function f(v: unknown): User | undefined {
  if (plain(v)) {
    // @ts-expect-error a boolean result tells the compiler nothing
    return v;
  }
  if (isUser(v)) return v;
  return undefined;
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});
