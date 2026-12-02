import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
// @ts-ignore plain .mjs helpers
import { typecheck } from "./_typecheck.mjs";
// @ts-ignore plain .mjs helpers
import { checkSnippet } from "./_snippet.mjs";
import { applyPatch, can, loadUser, saveUser, scoreOrZero, toPublic, toRow } from "./06-utility-types.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const exercise = path.join(here, "06-utility-types.ts");
const header =
  'import type { User, Role, Shape, NewUser, UserPatch, UserRow, PublicUser, FrozenUser, RoleActions, LoadedUser, SaveArgs, DropKind } from "./06-utility-types.ts";\n';

// Runs the real compiler on a small snippet. A line under "// @ts-expect-error" MUST be an error.
function check(name: string, code: string) {
  return checkSnippet(name, header + code);
}

test("the file compiles under strict mode and no placeholder is left", () => {
  const result = typecheck("06-utility-types.ts");
  assert.deepStrictEqual(result.errors, []);
  const source = fs.readFileSync(exercise, "utf8");
  assert.doesNotMatch(source, /your code here/, 'replace every "your code here" with your own code');
});

test("the file also compiles with noUncheckedIndexedAccess", () => {
  const result = typecheck("06-utility-types.ts", ["--noUncheckedIndexedAccess"]);
  assert.deepStrictEqual(result.errors, []);
});

test("the types are built with utility types, not retyped by hand", () => {
  const source = fs.readFileSync(exercise, "utf8");
  const line = (name: string) => (source.match(new RegExp("export type " + name + "\\s*=[^;]*;")) || [""])[0];
  assert.match(line("NewUser"), /\bOmit</, "NewUser: use Omit");
  assert.match(line("UserPatch"), /\bPartial</, "UserPatch: use Partial");
  assert.match(line("UserPatch"), /\bOmit</, "UserPatch: use Omit too");
  assert.match(line("UserRow"), /\bPick</, "UserRow: use Pick");
  assert.match(line("PublicUser"), /\bOmit</, "PublicUser: use Omit");
  assert.match(line("FrozenUser"), /\bReadonly</, "FrozenUser: use Readonly");
  assert.match(line("RoleActions"), /\bRecord</, "RoleActions: use Record");
  assert.match(line("LoadedUser"), /\bAwaited</, "LoadedUser: use Awaited");
  assert.match(line("LoadedUser"), /\bReturnType</, "LoadedUser: use ReturnType");
  assert.match(line("SaveArgs"), /\bParameters</, "SaveArgs: use Parameters");
});

test("tasks 1 to 4: NewUser, UserPatch, UserRow and PublicUser", () => {
  const result = check(
    "_tmp-06-shapes.ts",
    `export const a: NewUser = { name: "Ana", email: "a@x.com", passwordHash: "h" };
// @ts-expect-error a new user has no id yet
export const b: NewUser = { id: 1, name: "Ana", email: "a@x.com", passwordHash: "h" };
// @ts-expect-error the email is missing
export const c: NewUser = { name: "Ana", passwordHash: "h" };

export const d: UserPatch = {};
export const e: UserPatch = { email: "new@x.com" };
// @ts-expect-error the id can never change
export const f: UserPatch = { id: 2 };
// @ts-expect-error name must be a string
export const g: UserPatch = { name: 5 };

export const h: UserRow = { id: 1, name: "Ana" };
// @ts-expect-error the email is not in a row
export const i: UserRow = { id: 1, name: "Ana", email: "a@x.com" };
// @ts-expect-error the name is missing
export const j: UserRow = { id: 1 };

export const k: PublicUser = { id: 1, name: "Ana", email: "a@x.com" };
// @ts-expect-error the password hash must not be in a public user
export const l: PublicUser = { id: 1, name: "Ana", email: "a@x.com", passwordHash: "h" };
// @ts-expect-error the email is missing
export const m: PublicUser = { id: 1, name: "Ana" };
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 5: FrozenUser is readonly", () => {
  const result = check(
    "_tmp-06-frozen.ts",
    `const u: FrozenUser = { id: 1, name: "Ana", email: "a@x.com", passwordHash: "h" };
export const n: string = u.name;
// @ts-expect-error a readonly field cannot be changed
u.name = "Bo";
// @ts-expect-error the field email is required
export const bad: FrozenUser = { id: 1, name: "Ana", passwordHash: "h" };
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("task 6: RoleActions needs every role and nothing else", () => {
  const result = check(
    "_tmp-06-roles.ts",
    `export const ok: RoleActions = { admin: ["delete"], editor: ["edit"], viewer: [] };
// @ts-expect-error viewer is missing
export const missing: RoleActions = { admin: [], editor: [] };
// @ts-expect-error guest is not a Role
export const extra: RoleActions = { admin: [], editor: [], viewer: [], guest: [] };
// @ts-expect-error the values are lists of strings
export const wrong: RoleActions = { admin: "all", editor: [], viewer: [] };
`
  );
  assert.deepStrictEqual(result.errors, []);
});

test("tasks 7 and 8: LoadedUser and SaveArgs", async () => {
  const result = check(
    "_tmp-06-functions.ts",
    `export const ok: LoadedUser = { id: 1, name: "Ana", email: "a@x.com", passwordHash: "h" };
// @ts-expect-error LoadedUser is the user, not a Promise of the user
export const p: LoadedUser = Promise.resolve({ id: 1, name: "Ana", email: "a@x.com", passwordHash: "h" });
// @ts-expect-error the id is missing
export const q: LoadedUser = { name: "Ana", email: "a@x.com", passwordHash: "h" };

export const args: SaveArgs = ["Ana", 30, true];
// @ts-expect-error the age is a number
export const bad1: SaveArgs = ["Ana", "30", true];
// @ts-expect-error SaveArgs is a list (a tuple), not an object
export const bad2: SaveArgs = { name: "Ana", age: 30, notify: true };
// @ts-expect-error one argument is missing
export const bad3: SaveArgs = ["Ana", 30];
`
  );
  assert.deepStrictEqual(result.errors, []);
  // the given functions still work
  const user = await loadUser(7);
  assert.strictEqual(user.name, "User 7");
  assert.strictEqual(saveUser("Ana", 30, true), "saved Ana 30 and told them");
});

test("task 9: applyPatch returns a new user and keeps the old one", () => {
  const old = { id: 1, name: "Ana", email: "a@x.com", passwordHash: "h" };
  const next = applyPatch(old, { email: "new@x.com" });
  assert.deepStrictEqual(next, { id: 1, name: "Ana", email: "new@x.com", passwordHash: "h" });
  assert.deepStrictEqual(old, { id: 1, name: "Ana", email: "a@x.com", passwordHash: "h" });
  assert.notStrictEqual(next, old);
  assert.deepStrictEqual(applyPatch(old, {}), old);
});

test("task 10: toRow and toPublic have no extra fields", () => {
  const user = { id: 1, name: "Ana", email: "a@x.com", passwordHash: "secret" };
  assert.deepStrictEqual(toRow(user), { id: 1, name: "Ana" });
  assert.deepStrictEqual(toPublic(user), { id: 1, name: "Ana", email: "a@x.com" });
  assert.ok(!("passwordHash" in toPublic(user)), "the password hash must not leak");
});

test("task 11: scoreOrZero", () => {
  assert.strictEqual(scoreOrZero({ ana: 3 }, "ana"), 3);
  assert.strictEqual(scoreOrZero({ ana: 3 }, "bob"), 0);
  assert.strictEqual(scoreOrZero({ ana: 0 }, "ana"), 0);
  assert.strictEqual(scoreOrZero({}, "ana"), 0);
});

test("task 12: can", () => {
  const actions = { admin: ["delete", "edit"], editor: ["edit"], viewer: [] };
  assert.strictEqual(can(actions, "admin", "delete"), true);
  assert.strictEqual(can(actions, "editor", "delete"), false);
  assert.strictEqual(can(actions, "viewer", "edit"), false);
});

test("task 13 (bonus): DropKind keeps the other fields of each member", () => {
  const result = check(
    "_tmp-06-dropkind.ts",
    `export const a: DropKind<Shape> = { radius: 1 };
export const b: DropKind<Shape> = { side: 2 };
// @ts-expect-error the kind field is gone
export const c: DropKind<Shape> = { radius: 1, kind: "circle" };
// @ts-expect-error a member needs its own field
export const d: DropKind<Shape> = {};
export function size(x: DropKind<Shape>): number {
  return "radius" in x ? x.radius : x.side;
}
`
  );
  assert.deepStrictEqual(result.errors, []);
});
