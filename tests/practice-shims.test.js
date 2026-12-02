// The browser stand-ins for node:assert and node:test must agree with the real ones about pass and fail.
const test = require("node:test");
const assert = require("node:assert");
const real = require("node:assert");
const realStrict = require("node:assert/strict");
const S = require("../practice-shims.js");

const mine = S.makeAssert(false);
const mineStrict = S.makeAssert(true);
class MyErr extends Error {}
const circ = {}; circ.self = circ;
const circ2 = {}; circ2.self = circ2;

// [method, ...arguments]. The shim and the real module must both pass, or both throw.
const CASES = [
  ["ok", 1], ["ok", 0], ["ok", ""], ["ok", "a"], ["ok", null], ["ok", []],
  ["equal", 1, "1"], ["equal", 1, 2], ["equal", NaN, NaN], ["equal", null, undefined], ["notEqual", 1, "1"], ["notEqual", 1, 2],
  ["strictEqual", 1, 1], ["strictEqual", 1, "1"], ["strictEqual", NaN, NaN], ["strictEqual", 0, -0], ["strictEqual", {}, {}], ["strictEqual", "a", "a"],
  ["notStrictEqual", 1, "1"], ["notStrictEqual", NaN, NaN], ["notStrictEqual", 0, -0],
  ["deepStrictEqual", [1, 2], [1, 2]], ["deepStrictEqual", [1, 2], [2, 1]], ["deepStrictEqual", [1], ["1"]], ["deepStrictEqual", { a: 1 }, { a: 1 }],
  ["deepStrictEqual", { a: 1, b: 2 }, { b: 2, a: 1 }], ["deepStrictEqual", { a: 1 }, { a: 1, b: undefined }], ["deepStrictEqual", [1, , 3], [1, undefined, 3]],
  ["deepStrictEqual", new Map([[1, { a: 1 }]]), new Map([[1, { a: 1 }]])], ["deepStrictEqual", new Map([[1, 2]]), new Map([[1, 3]])],
  ["deepStrictEqual", new Set([1, 2]), new Set([2, 1])], ["deepStrictEqual", new Set([{ a: 1 }]), new Set([{ a: 1 }])], ["deepStrictEqual", new Set([1]), new Set([2])],
  ["deepStrictEqual", new Date(5), new Date(5)], ["deepStrictEqual", new Date(5), new Date(6)], ["deepStrictEqual", /a/g, /a/g], ["deepStrictEqual", /a/g, /a/i],
  ["deepStrictEqual", NaN, NaN], ["deepStrictEqual", 0, -0], ["deepStrictEqual", [NaN], [NaN]], ["deepStrictEqual", circ, circ2],
  ["deepStrictEqual", new Error("x"), new Error("x")], ["deepStrictEqual", new Error("x"), new Error("y")],
  ["deepStrictEqual", Object.create(null), {}], ["deepStrictEqual", [], {}], ["deepStrictEqual", null, undefined], ["deepStrictEqual", { a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }],
  ["notDeepStrictEqual", [1], [2]], ["notDeepStrictEqual", [1], [1]],
  ["deepEqual", [1, 2], ["1", "2"]], ["deepEqual", { a: 1 }, { a: "1" }], ["deepEqual", { a: 1 }, { a: 2 }], ["deepEqual", [1], [1, 2]],
  ["match", "hello", /ell/], ["match", "hello", /xyz/], ["match", 5, /5/],
  ["doesNotMatch", "hello", /xyz/], ["doesNotMatch", "hello", /ell/],
];

for (const [method, ...args] of CASES) {
  const label = method + "(" + args.map(a => S.inspect(a)).join(", ") + ")";
  test("agrees with node: " + label, () => {
    const run = (mod) => { try { mod[method](...args); return "pass"; } catch (e) { return e.code === "ERR_ASSERTION" ? "fail" : "other:" + e.name; } };
    assert.strictEqual(run(mine), run(real), label + " (loose)");
    assert.strictEqual(run(mineStrict), run(realStrict), label + " (strict)");
  });
}

const THROWS = [
  ["no error", () => 1, undefined],
  ["any error", () => { throw new Error("x"); }, undefined],
  ["regex fits", () => { throw new Error("boom"); }, /boom/],
  ["regex does not fit", () => { throw new Error("boom"); }, /zzz/],
  ["class fits", () => { throw new TypeError("t"); }, TypeError],
  ["parent class fits", () => { throw new TypeError("t"); }, Error],
  ["class does not fit", () => { throw new Error("t"); }, TypeError],
  ["custom class fits", () => { throw new MyErr("t"); }, MyErr],
  ["object fits", () => { throw new TypeError("abc"); }, { name: "TypeError", message: "abc" }],
  ["object regex fits", () => { throw new TypeError("abc"); }, { message: /ab/ }],
  ["object does not fit", () => { throw new TypeError("abc"); }, { message: "other" }],
  ["validate true", () => { throw new Error("x"); }, (e) => e.message === "x"],
  ["validate false", () => { throw new Error("x"); }, (e) => e.message === "y"],
  ["message only", () => { throw new Error("x"); }, "a message"],
  ["thrown non-error", () => { throw "oops"; }, undefined],
];
for (const [name, fn, expected] of THROWS) {
  test("throws agrees with node: " + name, () => {
    const run = (mod) => { try { mod.throws(fn, expected); return "pass"; } catch (e) { return e.code === "ERR_ASSERTION" ? "fail" : "other:" + e.name; } };
    assert.strictEqual(run(mine), run(real));
  });
  test("rejects agrees with node: " + name, async () => {
    const run = async (mod) => { try { await mod.rejects(async () => fn(), expected); return "pass"; } catch (e) { return e.code === "ERR_ASSERTION" ? "fail" : "other:" + e.name; } };
    assert.strictEqual(await run(mine), await run(real));
  });
}

test("doesNotThrow and fail", () => {
  mine.doesNotThrow(() => 1);
  assert.throws(() => mine.doesNotThrow(() => { throw new Error("x"); }), /unwanted exception/);
  assert.throws(() => mine.fail("nope"), /nope/);
});

test("a custom message is used, and an Error message is thrown as it is", () => {
  assert.throws(() => mine.strictEqual(1, 2, "mine"), { message: "mine", code: "ERR_ASSERTION" });
  const boom = new RangeError("range");
  assert.throws(() => mine.strictEqual(1, 2, boom), (e) => e === boom);
});

test("strict mode turns equal into strictEqual", () => {
  assert.throws(() => mineStrict.equal(1, "1"));
  mine.equal(1, "1");
});

test("the test runner runs tests in order, handles async, describe, skip and failures", async () => {
  const r = S.makeTestRunner({ timeoutMs: 200 });
  const order = [];
  r.test("first", () => { order.push(1); });
  r.test("async ok", async () => { await new Promise(res => setTimeout(res, 10)); order.push(2); });
  r.describe("group", () => { r.it("inner", () => { order.push(3); }); });
  r.test("bad", () => mine.strictEqual(1, 2));
  r.test.skip("skipped", () => { order.push(99); });
  r.test("hangs", () => new Promise(() => {}));
  const results = await r.run();
  assert.deepStrictEqual(order, [1, 2, 3]);
  assert.deepStrictEqual(results.map(x => x.status), ["pass", "pass", "pass", "fail", "skip", "fail"]);
  assert.strictEqual(results[2].name, "group > inner");
  assert.match(results[3].message, /strictly equal/);
  assert.strictEqual(results[3].actual, "1");
  assert.match(results[5].message, /did not finish/);
});
