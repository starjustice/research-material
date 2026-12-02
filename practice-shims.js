// Small stand-ins for node:assert and node:test, so the practice exercises can run in the browser (practice.html).
// No DOM here, so node:test can check them against the real modules (tests/practice-shims.test.js).
// They cover what the exercises in learn/*/practice use. They do not copy Node's error messages word for word.
(function () {
  "use strict";

  // ---- a short text for a value, used in messages ----
  function inspect(v, depth = 0, seen = []) {
    if (typeof v === "string") return JSON.stringify(v);
    if (typeof v === "bigint") return v + "n";
    if (typeof v === "symbol" || typeof v === "undefined" || typeof v === "number" || typeof v === "boolean" || v === null) return String(v);
    if (typeof v === "function") return "[Function" + (v.name ? ": " + v.name : " (anonymous)") + "]";
    if (seen.includes(v)) return "[Circular]";
    if (v instanceof Error) return "[" + String(v) + "]";
    if (v instanceof Date) return isNaN(v) ? "Invalid Date" : v.toISOString();
    if (v instanceof RegExp) return String(v);
    if (depth > 3) return Array.isArray(v) ? "[Array]" : "[Object]";
    const next = seen.concat([v]);
    if (Array.isArray(v)) return "[" + v.slice(0, 20).map(x => inspect(x, depth + 1, next)).join(", ") + (v.length > 20 ? ", ... " + (v.length - 20) + " more" : "") + "]";
    if (v instanceof Map) return "Map(" + v.size + ") {" + [...v].map(([k, x]) => inspect(k, depth + 1, next) + " => " + inspect(x, depth + 1, next)).join(", ") + "}";
    if (v instanceof Set) return "Set(" + v.size + ") {" + [...v].map(x => inspect(x, depth + 1, next)).join(", ") + "}";
    const keys = Object.keys(v);
    const name = v.constructor && v.constructor.name && v.constructor.name !== "Object" ? v.constructor.name + " " : "";
    return name + "{" + keys.slice(0, 20).map(k => k + ": " + inspect(v[k], depth + 1, next)).join(", ") + (keys.length > 20 ? ", ..." : "") + "}";
  }

  class AssertionError extends Error {
    constructor(options) {
      super(options.message);
      this.name = "AssertionError";
      this.code = "ERR_ASSERTION";
      this.actual = options.actual;
      this.expected = options.expected;
      this.operator = options.operator;
      this.generatedMessage = !options.userMessage;
    }
  }

  // The message argument of an assertion can be text or an Error. An Error is thrown as it is.
  function failWith(userMessage, generated, actual, expected, operator) {
    if (userMessage instanceof Error) throw userMessage;
    throw new AssertionError({ message: userMessage != null ? String(userMessage) : generated, actual, expected, operator, userMessage: userMessage != null });
  }

  const tag = (v) => Object.prototype.toString.call(v);

  // strict: compare like deepStrictEqual (Object.is, same kind of object). Not strict: like deepEqual (== for simple values).
  function deep(a, b, strict, seen = []) {
    if (strict ? Object.is(a, b) : (a == b || (a !== a && b !== b))) return true;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
    if (strict && tag(a) !== tag(b)) return false;
    if (strict && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b) && tag(a) === "[object Object]" &&
        (Object.getPrototypeOf(a) === Object.prototype || Object.getPrototypeOf(b) === Object.prototype || Object.getPrototypeOf(a) === null || Object.getPrototypeOf(b) === null)) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (seen.some(([x, y]) => x === a && y === b)) return true;
    const next = seen.concat([[a, b]]);
    if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date && Object.is(a.getTime(), b.getTime());
    if (a instanceof RegExp || b instanceof RegExp) return a instanceof RegExp && b instanceof RegExp && String(a) === String(b);
    if (a instanceof Error || b instanceof Error) {
      if (!(a instanceof Error && b instanceof Error) || a.message !== b.message || a.name !== b.name) return false;
    }
    if (a instanceof Map || b instanceof Map) {
      if (!(a instanceof Map && b instanceof Map) || a.size !== b.size) return false;
      for (const [k, v] of a) { if (!b.has(k) || !deep(v, b.get(k), strict, next)) return false; }
      return true;
    }
    if (a instanceof Set || b instanceof Set) {
      if (!(a instanceof Set && b instanceof Set) || a.size !== b.size) return false;
      outer: for (const x of a) {
        if (b.has(x)) continue;
        if (typeof x === "object" && x !== null) { for (const y of b) { if (deep(x, y, strict, next)) continue outer; } }
        return false;
      }
      return true;
    }
    const ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (const k of ka) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
      if (!deep(a[k], b[k], strict, next)) return false;
    }
    if (strict) {
      const sa = Object.getOwnPropertySymbols(a).filter(s => Object.prototype.propertyIsEnumerable.call(a, s));
      const sb = Object.getOwnPropertySymbols(b).filter(s => Object.prototype.propertyIsEnumerable.call(b, s));
      if (sa.length !== sb.length) return false;
      for (const s of sa) { if (!deep(a[s], b[s], strict, next)) return false; }
    }
    return true;
  }

  // Does a thrown error fit what throws() or rejects() expected?
  function errorFits(err, expected, userMessage, operator) {
    if (expected instanceof RegExp) {
      if (!expected.test(String(err))) failWith(userMessage, "The input did not match the regular expression " + expected + ". Input: " + inspect(String(err)), err, expected, operator);
      return;
    }
    if (typeof expected === "function") {
      if (expected.prototype !== undefined && err instanceof expected) return;
      if (Error.isPrototypeOf(expected) || expected === Error) failWith(userMessage, "The error is expected to be an instance of " + expected.name + ". Received " + (err && err.constructor ? err.constructor.name : inspect(err)), err, expected, operator);
      if (expected.call({}, err) !== true) failWith(userMessage, "The " + (expected.name ? '"' + expected.name + '" ' : "") + "validation function is expected to return true", err, expected, operator);
      return;
    }
    if (expected && typeof expected === "object") {
      for (const k of Object.keys(expected)) {
        const want = expected[k], got = err == null ? undefined : err[k];
        const ok = want instanceof RegExp && typeof got === "string" ? want.test(got) : deep(got, want, true);
        if (!ok) failWith(userMessage, "Expected values to be strictly deep-equal on the error property " + k + ": " + inspect(got) + " should be " + inspect(want), err, expected, operator);
      }
    }
  }

  function makeAssert(strictMode) {
    function ok(value, message) {
      if (!value) failWith(message, "The expression evaluated to a falsy value: " + inspect(value), value, true, "==");
    }
    const assert = function (value, message) { if (!value) failWith(message, "The expression evaluated to a falsy value: " + inspect(value), value, true, "=="); };
    assert.ok = ok;
    assert.AssertionError = AssertionError;
    assert.fail = (message) => failWith(message === undefined ? "Failed" : message, "Failed", undefined, undefined, "fail");
    assert.strictEqual = (a, b, m) => { if (!Object.is(a, b)) failWith(m, "Expected values to be strictly equal:\n\n" + inspect(a) + " !== " + inspect(b), a, b, "strictEqual"); };
    assert.notStrictEqual = (a, b, m) => { if (Object.is(a, b)) failWith(m, 'Expected "actual" to be strictly unequal to: ' + inspect(b), a, b, "notStrictEqual"); };
    assert.deepStrictEqual = (a, b, m) => { if (!deep(a, b, true)) failWith(m, "Expected values to be strictly deep-equal:\n" + inspect(a) + "\n\nshould equal\n\n" + inspect(b), a, b, "deepStrictEqual"); };
    assert.notDeepStrictEqual = (a, b, m) => { if (deep(a, b, true)) failWith(m, 'Expected "actual" not to be strictly deep-equal to: ' + inspect(b), a, b, "notDeepStrictEqual"); };
    if (strictMode) {
      assert.equal = assert.strictEqual; assert.notEqual = assert.notStrictEqual;
      assert.deepEqual = assert.deepStrictEqual; assert.notDeepEqual = assert.notDeepStrictEqual;
    } else {
      assert.equal = (a, b, m) => { if (!(a == b || (a !== a && b !== b))) failWith(m, inspect(a) + " == " + inspect(b), a, b, "=="); };
      assert.notEqual = (a, b, m) => { if (a == b || (a !== a && b !== b)) failWith(m, inspect(a) + " != " + inspect(b), a, b, "!="); };
      assert.deepEqual = (a, b, m) => { if (!deep(a, b, false)) failWith(m, "Expected values to be loosely deep-equal:\n" + inspect(a) + "\n\nshould loosely deep-equal\n\n" + inspect(b), a, b, "deepEqual"); };
      assert.notDeepEqual = (a, b, m) => { if (deep(a, b, false)) failWith(m, 'Expected "actual" not to be loosely deep-equal to: ' + inspect(b), a, b, "notDeepEqual"); };
    }
    assert.match = (s, re, m) => {
      if (typeof s !== "string" || !(re instanceof RegExp) || !re.test(s)) failWith(m, "The input did not match the regular expression " + re + ". Input:\n\n" + inspect(s), s, re, "match");
    };
    assert.doesNotMatch = (s, re, m) => {
      if (typeof s === "string" && re instanceof RegExp && re.test(s)) failWith(m, "The input was expected to not match the regular expression " + re + ". Input:\n\n" + inspect(s), s, re, "doesNotMatch");
    };
    assert.throws = (fn, expected, message) => {
      if (typeof fn !== "function") throw new TypeError('The "fn" argument must be of type function.');
      if (typeof expected === "string") { message = expected; expected = undefined; }
      let threw = false, err;
      try { fn(); } catch (e) { threw = true; err = e; }
      if (!threw) failWith(message, "Missing expected exception" + (expected && expected.name ? " (" + expected.name + ")." : "."), undefined, expected, "throws");
      errorFits(err, expected, message, "throws");
    };
    assert.doesNotThrow = (fn, expected, message) => {
      if (typeof fn !== "function") throw new TypeError('The "fn" argument must be of type function.');
      try { fn(); } catch (e) { failWith(typeof expected === "string" ? expected : message, "Got unwanted exception.\nActual message: " + inspect(e && e.message), e, expected, "doesNotThrow"); }
    };
    assert.rejects = async (promiseOrFn, expected, message) => {
      if (typeof expected === "string") { message = expected; expected = undefined; }
      let threw = false, err;
      try { await (typeof promiseOrFn === "function" ? promiseOrFn() : promiseOrFn); } catch (e) { threw = true; err = e; }
      if (!threw) failWith(message, "Missing expected rejection" + (expected && expected.name ? " (" + expected.name + ")." : "."), undefined, expected, "rejects");
      errorFits(err, expected, message, "rejects");
    };
    assert.doesNotReject = async (promiseOrFn, expected, message) => {
      try { await (typeof promiseOrFn === "function" ? promiseOrFn() : promiseOrFn); } catch (e) { failWith(typeof expected === "string" ? expected : message, "Got unwanted rejection.\nActual message: " + inspect(e && e.message), e, expected, "doesNotReject"); }
    };
    assert.ifError = (v) => { if (v !== null && v !== undefined) failWith(undefined, "ifError got unwanted exception: " + inspect(v && v.message ? v.message : v), v, null, "ifError"); };
    return assert;
  }

  // ---- node:test ----
  // test() and describe() only collect the tests. run() runs them one after the other, like node:test does.
  function makeTestRunner({ timeoutMs = 5000 } = {}) {
    const tests = [];
    const suite = [];
    function add(name, options, fn, extra) {
      if (typeof options === "function") { fn = options; options = {}; }
      options = options || {};
      tests.push({ name: suite.concat([String(name)]).join(" > "), fn, skip: !!(options.skip || extra === "skip"), todo: !!(options.todo || extra === "todo") });
    }
    const test = (name, options, fn) => add(name, options, fn);
    test.skip = (name, options, fn) => add(name, options, fn, "skip");
    test.todo = (name, options, fn) => add(name, options, fn, "todo");
    function describe(name, options, fn) {
      if (typeof options === "function") fn = options;
      suite.push(String(name));
      try { if (typeof fn === "function") fn(); } finally { suite.pop(); }
    }
    describe.skip = () => {};
    const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error("The test did not finish in " + ms / 1000 + " seconds. A promise that never settles, or a timer that never fires, can cause this.")), ms));
    async function run(onResult) {
      const results = [];
      for (const t of tests) {
        const r = { name: t.name, status: "pass", message: "" };
        if (t.skip || t.todo) r.status = "skip";
        else {
          try {
            const ctx = { name: t.name, diagnostic() {}, skip() {}, todo() {} };
            await Promise.race([Promise.resolve().then(() => t.fn(ctx)), timeout(timeoutMs)]);
          } catch (e) {
            r.status = "fail";
            r.message = e && e.message ? e.message : String(e);
            if (e && e.name && e.name !== "Error") r.errorName = e.name;
            if (e && e.operator === "strictEqual" || e && e.operator === "deepStrictEqual") { r.actual = inspect(e.actual); r.expected = inspect(e.expected); }
          }
        }
        results.push(r);
        if (onResult) onResult(r);
      }
      return results;
    }
    return { test, describe, it: test, tests, run };
  }

  const api = { inspect, deep, AssertionError, makeAssert, makeTestRunner };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.PracticeShims = api;
})();
