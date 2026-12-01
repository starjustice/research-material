const test = require("node:test");
const assert = require("node:assert");
const { h, diff } = require("./03-tiny-diff");

test("the same tree gives no patches", () => {
  const tree = () => h("div", { id: "a" }, h("h1", {}, "Shop"), h("span", {}, "Cart: 0"));
  assert.deepStrictEqual(diff(tree(), tree()), []);
});

test("changed text gives one text patch at the right path", () => {
  const before = h("div", {}, h("span", {}, "Cart: 0"));
  const after = h("div", {}, h("span", {}, "Cart: 1"));
  assert.deepStrictEqual(diff(before, after), [{ op: "text", path: "0.0.0", value: "Cart: 1" }]);
});

test("a changed prop gives a prop patch", () => {
  const before = h("input", { className: "a" });
  const after = h("input", { className: "b" });
  assert.deepStrictEqual(diff(before, after), [{ op: "prop", path: "0", name: "className", value: "b" }]);
});

test("a new prop and a removed prop", () => {
  assert.deepStrictEqual(diff(h("p", {}), h("p", { id: "x" })), [{ op: "prop", path: "0", name: "id", value: "x" }]);
  assert.deepStrictEqual(diff(h("p", { id: "x" }), h("p", {})), [{ op: "prop", path: "0", name: "id", value: undefined }]);
});

test("a different type replaces the node", () => {
  const after = h("h1", {}, "Hi");
  assert.deepStrictEqual(diff(h("p", {}, "Hi"), after), [{ op: "replace", path: "0", node: after }]);
});

test("a string against an element replaces the node", () => {
  const after = h("b", {}, "x");
  assert.deepStrictEqual(diff(h("div", {}, "x"), h("div", {}, after)), [{ op: "replace", path: "0.0", node: after }]);
});

test("a different type at the root throws away everything under it: no patches inside", () => {
  const before = h("div", {}, h("form", { id: "old" }, "typed text"));
  const after = h("section", {}, h("form", { id: "new" }, "other"));
  const patches = diff(before, after);
  assert.strictEqual(patches.length, 1);
  assert.strictEqual(patches[0].op, "replace");
  assert.strictEqual(patches[0].path, "0");
});

test("a child added at the end", () => {
  const added = h("li", {}, "C");
  const before = h("ul", {}, h("li", {}, "A"), h("li", {}, "B"));
  const after = h("ul", {}, h("li", {}, "A"), h("li", {}, "B"), added);
  assert.deepStrictEqual(diff(before, after), [{ op: "add", path: "0.2", node: added }]);
});

test("children removed from the end, lowest index first", () => {
  const before = h("ul", {}, h("li", {}, "A"), h("li", {}, "B"), h("li", {}, "C"));
  const after = h("ul", {}, h("li", {}, "A"));
  assert.deepStrictEqual(diff(before, after), [
    { op: "remove", path: "0.1" },
    { op: "remove", path: "0.2" },
  ]);
});

test("props come before children, and paths go deep", () => {
  const before = h("div", { id: "a" }, h("p", {}, h("b", {}, "x")));
  const after = h("div", { id: "b" }, h("p", {}, h("b", {}, "y")));
  assert.deepStrictEqual(diff(before, after), [
    { op: "prop", path: "0", name: "id", value: "b" },
    { op: "text", path: "0.0.0.0", value: "y" },
  ]);
});

test("insert at the start without keys: every spot changes (this is why keys exist)", () => {
  const before = h("ul", {}, h("li", {}, "B"), h("li", {}, "C"));
  const after = h("ul", {}, h("li", {}, "A"), h("li", {}, "B"), h("li", {}, "C"));
  const patches = diff(before, after);
  assert.deepStrictEqual(patches.map((p) => p.op + " " + p.path), ["text 0.0.0", "text 0.1.0", "add 0.2"]);
  assert.strictEqual(patches[0].value, "A");
  assert.strictEqual(patches[1].value, "B");
});

test("diff does not change its inputs", () => {
  const before = h("div", { id: "a" }, h("p", {}, "x"));
  const after = h("div", { id: "b" }, h("p", {}, "y"), h("p", {}, "z"));
  const copyBefore = JSON.stringify(before);
  const copyAfter = JSON.stringify(after);
  assert.ok(Array.isArray(diff(before, after)), "diff must return a list");
  assert.strictEqual(JSON.stringify(before), copyBefore);
  assert.strictEqual(JSON.stringify(after), copyAfter);
});
