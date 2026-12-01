import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
// @ts-ignore plain .mjs helpers
import { typecheck } from "./_typecheck.mjs";
// @ts-ignore plain .mjs helpers
import { checkSnippet } from "./_snippet.mjs";
import { isPerson, parsePerson, render, toNumber, type ApiState } from "./workbook-2-narrowing.ts";

const here = path.dirname(fileURLToPath(import.meta.url));

test("the file compiles under strict mode", () => {
  assert.deepStrictEqual(typecheck("workbook-2-narrowing.ts").errors, []);
});

test("task 5: toNumber", () => {
  assert.strictEqual(toNumber(5), 5);
  assert.strictEqual(toNumber(NaN), 0);
  assert.strictEqual(toNumber(" 42 "), 42);
  assert.strictEqual(toNumber("3.5"), 3.5);
  assert.strictEqual(toNumber(""), 0);
  assert.strictEqual(toNumber("   "), 0);
  assert.strictEqual(toNumber("abc"), 0);
  assert.strictEqual(toNumber(null), 0);
  assert.strictEqual(toNumber(0), 0);
});

test("task 6: render each status", () => {
  assert.strictEqual(render({ status: "loading" }), "Loading...");
  assert.strictEqual(render({ status: "error", message: "boom" }), "Error: boom");
  assert.strictEqual(render({ status: "success", items: [] }), "No items");
  assert.strictEqual(render({ status: "success", items: ["a", "b"] }), "a, b");
});

test("task 6: an unknown status throws at run time", () => {
  const bad = { status: "paused" } as unknown as ApiState;
  assert.throws(() => render(bad), /Unexpected value/);
});

test("task 6: render ends with assertNever, so a new status is a compile error", () => {
  const source = fs.readFileSync(path.join(here, "workbook-2-narrowing.ts"), "utf8");
  assert.match(source, /return assertNever\(state\)/);
});

test("task 7: isPerson says yes and no", () => {
  assert.strictEqual(isPerson({ id: 1, name: "Ana" }), true);
  assert.strictEqual(isPerson({ id: 1, name: "Ana", age: 30 }), true);
  assert.strictEqual(isPerson({ id: 1, name: "Ana", age: undefined }), true);
  assert.strictEqual(isPerson({ id: "1", name: "Ana" }), false);
  assert.strictEqual(isPerson({ id: 1 }), false);
  assert.strictEqual(isPerson({ id: 1, name: "Ana", age: "30" }), false);
  assert.strictEqual(isPerson(null), false);
  assert.strictEqual(isPerson(undefined), false);
  assert.strictEqual(isPerson("Ana"), false);
  assert.strictEqual(isPerson([1, "Ana"]), false);
});

test("task 7: the guard narrows unknown to Person", () => {
  const result = checkSnippet(
    "_tmp-w2-guard.ts",
    `import { isPerson } from "./workbook-2-narrowing.ts";
export function f(v: unknown): string {
  // @ts-expect-error v is unknown before the check
  const early = v.name;
  if (isPerson(v)) {
    const name: string = v.name;
    const age: number | undefined = v.age;
    return name + age + early;
  }
  return "no";
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 8: parsePerson", () => {
  assert.deepStrictEqual(parsePerson('{"id":1,"name":"Ana"}'), { ok: true, value: { id: 1, name: "Ana" } });
  assert.deepStrictEqual(parsePerson("{not json"), { ok: false, error: "invalid JSON" });
  assert.deepStrictEqual(parsePerson('{"id":"1","name":"Ana"}'), { ok: false, error: "not a person" });
  assert.deepStrictEqual(parsePerson("null"), { ok: false, error: "not a person" });
  assert.deepStrictEqual(parsePerson("[]"), { ok: false, error: "not a person" });
});

test("task 8: the result is only usable after you check ok", () => {
  const result = checkSnippet(
    "_tmp-w2-result.ts",
    `import { parsePerson } from "./workbook-2-narrowing.ts";
const r = parsePerson("{}");
// @ts-expect-error value exists only when ok is true
const early = r.value;
if (r.ok) {
  const name: string = r.value.name;
  console.log(name);
} else {
  const message: string = r.error;
  console.log(message);
}
export { early };
`
  );
  assert.deepStrictEqual(result.errors, []);
});
