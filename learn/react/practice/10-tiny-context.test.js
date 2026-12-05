const test = require("node:test");
const assert = require("node:assert");
const { createContext, provide, read, whoDrawsAgain } = require("./10-tiny-context");

// ---------- Task 1: createContext, provide, read ----------

test("no provide: read gives the default", () => {
  const User = createContext("nobody");
  assert.strictEqual(read(User), "nobody");
});

test("inside provide: read gives the provided value", () => {
  const User = createContext("nobody");
  assert.strictEqual(provide(User, "Ann", () => read(User)), "Ann");
});

test("the closest provide wins", () => {
  const User = createContext("nobody");
  const seen = provide(User, "Ann", () =>
    [read(User), provide(User, "Ben", () => read(User)), read(User)]
  );
  assert.deepStrictEqual(seen, ["Ann", "Ben", "Ann"]);
});

test("after provide ends, the old value is back", () => {
  const User = createContext("nobody");
  provide(User, "Ann", () => read(User));
  assert.strictEqual(read(User), "nobody");
});

test("two contexts do not mix", () => {
  const User = createContext("nobody");
  const Theme = createContext("light");
  const seen = provide(User, "Ann", () => [read(User), read(Theme)]);
  assert.deepStrictEqual(seen, ["Ann", "light"]);
});

test("the old value is back even when fn throws", () => {
  const User = createContext("nobody");
  assert.throws(() => provide(User, "Ann", () => { throw new Error("boom"); }), /boom/);
  assert.strictEqual(read(User), "nobody");
});

test("undefined can be provided on purpose", () => {
  const User = createContext("nobody");
  assert.strictEqual(provide(User, undefined, () => read(User)), undefined);
});

// ---------- Task 2: whoDrawsAgain ----------

const parts = [
  { name: "ThemeButton", reads: ["theme"] },
  { name: "CartBadge", reads: ["cart"] },
  { name: "Header", reads: ["theme", "user"] },
  { name: "Footer", reads: [] },
];

test("split contexts: only the readers of the changed value", () => {
  const before = { theme: "dark", cart: 0, user: "Ann" };
  const after = { theme: "dark", cart: 1, user: "Ann" };
  assert.deepStrictEqual(whoDrawsAgain(parts, before, after), ["CartBadge"]);
});

test("a component that reads two contexts draws if either changed", () => {
  const before = { theme: "dark", cart: 0, user: "Ann" };
  const after = { theme: "dark", cart: 0, user: "Ben" };
  assert.deepStrictEqual(whoDrawsAgain(parts, before, after), ["Header"]);
});

test("the same text again: nobody draws", () => {
  const before = { theme: "dark", cart: 0, user: "Ann" };
  const after = { theme: "dark", cart: 0, user: "Ann" };
  assert.deepStrictEqual(whoDrawsAgain(parts, before, after), []);
});

test("a new object with the same fields counts as changed", () => {
  const comps = [{ name: "Reader", reads: ["auth"] }];
  assert.deepStrictEqual(
    whoDrawsAgain(comps, { auth: { user: "Ann" } }, { auth: { user: "Ann" } }),
    ["Reader"]
  );
});

test("the same object does not count as changed", () => {
  const comps = [{ name: "Reader", reads: ["auth"] }];
  const auth = { user: "Ann" };
  assert.deepStrictEqual(whoDrawsAgain(comps, { auth }, { auth }), []);
});

test("Object.is details: NaN equals NaN, but 0 and -0 differ", () => {
  const comps = [{ name: "Reader", reads: ["n"] }];
  assert.deepStrictEqual(whoDrawsAgain(comps, { n: NaN }, { n: NaN }), []);
  assert.deepStrictEqual(whoDrawsAgain(comps, { n: 0 }, { n: -0 }), ["Reader"]);
});

test("one big context: every reader draws", () => {
  const comps = [
    { name: "ThemeButton", reads: ["app"] },
    { name: "CartBadge", reads: ["app"] },
  ];
  const before = { app: { theme: "dark", cart: 0 } };
  const after = { app: { theme: "dark", cart: 1 } };
  assert.deepStrictEqual(whoDrawsAgain(comps, before, after), ["ThemeButton", "CartBadge"]);
});
