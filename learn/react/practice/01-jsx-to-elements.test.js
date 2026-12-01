const test = require("node:test");
const assert = require("node:assert");
const { createElement, renderToString, Fragment } = require("./01-jsx-to-elements");

// Task 1: createElement
test("createElement gives a plain object with type and props", () => {
  assert.deepStrictEqual(createElement("img", { src: "a.png" }), { type: "img", props: { src: "a.png" } });
});

test("createElement treats null props as an empty object", () => {
  assert.deepStrictEqual(createElement("br", null), { type: "br", props: {} });
});

test("one child is stored as itself, not in an array", () => {
  assert.deepStrictEqual(createElement("h1", null, "Hi"), { type: "h1", props: { children: "Hi" } });
});

test("two or more children are stored in an array", () => {
  assert.deepStrictEqual(createElement("h1", { className: "big" }, "Hi ", "Ana"), {
    type: "h1",
    props: { className: "big", children: ["Hi ", "Ana"] },
  });
});

test("no children means no children key", () => {
  assert.ok(!("children" in createElement("div", { id: "a" }).props));
});

test("createElement does not change the props it was given", () => {
  const props = { id: "a" };
  createElement("div", props, "x");
  assert.deepStrictEqual(props, { id: "a" });
});

test("createElement keeps a function as the type", () => {
  function Greeting() {}
  assert.strictEqual(createElement(Greeting, { name: "Ana" }).type, Greeting);
});

// Task 2: renderToString, text and plain tags
test("text and numbers are written out", () => {
  assert.strictEqual(renderToString("hello"), "hello");
  assert.strictEqual(renderToString(42), "42");
});

test("text is escaped", () => {
  assert.strictEqual(renderToString("<b>&"), "&lt;b&gt;&amp;");
});

test("null, undefined, true and false draw nothing", () => {
  assert.strictEqual(renderToString(null), "");
  assert.strictEqual(renderToString(undefined), "");
  assert.strictEqual(renderToString(true), "");
  assert.strictEqual(renderToString(false), "");
});

test("a plain tag with text", () => {
  assert.strictEqual(renderToString(createElement("h1", null, "Hi")), "<h1>Hi</h1>");
});

test("className is written as class", () => {
  assert.strictEqual(renderToString(createElement("p", { className: "x", id: "a" }, "Hi")), '<p class="x" id="a">Hi</p>');
});

test("attribute values are escaped", () => {
  assert.strictEqual(renderToString(createElement("a", { title: 'say "hi"' }, "x")), '<a title="say &quot;hi&quot;">x</a>');
});

test("nested tags and several children", () => {
  const tree = createElement("ul", null, createElement("li", null, "a"), createElement("li", null, "b"));
  assert.strictEqual(renderToString(tree), "<ul><li>a</li><li>b</li></ul>");
});

test("an array of children, with a false in it", () => {
  const items = ["a", "b"].map((t) => createElement("li", null, t));
  assert.strictEqual(renderToString(createElement("ul", null, [false, ...items])), "<ul><li>a</li><li>b</li></ul>");
});

// Task 3: components
test("a function component is called with its props", () => {
  function Greeting({ name }) {
    return createElement("h1", null, "Hi ", name);
  }
  assert.strictEqual(renderToString(createElement(Greeting, { name: "Ana" })), "<h1>Hi Ana</h1>");
});

test("writing the tag does not call the function, rendering does", () => {
  let calls = 0;
  function Greeting() {
    calls++;
    return createElement("p", null, "x");
  }
  const element = createElement(Greeting, null);
  assert.strictEqual(calls, 0);
  renderToString(element);
  assert.strictEqual(calls, 1);
});

test("a component can return another component", () => {
  const order = [];
  function Greeting({ name }) {
    order.push("Greeting");
    return createElement("h1", null, "Hi ", name);
  }
  function App() {
    order.push("App");
    return createElement(Greeting, { name: "Ana" });
  }
  assert.strictEqual(renderToString(createElement(App, null)), "<h1>Hi Ana</h1>");
  assert.deepStrictEqual(order, ["App", "Greeting"]);
});

test("the same component used twice runs twice", () => {
  let calls = 0;
  function Badge() {
    calls++;
    return createElement("b", null, "new");
  }
  assert.strictEqual(renderToString(createElement("p", null, createElement(Badge, null), createElement(Badge, null))), "<p><b>new</b><b>new</b></p>");
  assert.strictEqual(calls, 2);
});

test("a component can return null", () => {
  function Nothing() {
    return null;
  }
  assert.strictEqual(renderToString(createElement("div", null, createElement(Nothing, null))), "<div></div>");
});

// Task 4: Fragment
test("a Fragment draws its children with no tag", () => {
  const tree = createElement(Fragment, null, createElement("h1", null, "Hi"), createElement("p", null, "Yo"));
  assert.strictEqual(renderToString(tree), "<h1>Hi</h1><p>Yo</p>");
});

test("a component can return a Fragment (two siblings, one object)", () => {
  function Pair() {
    return createElement(Fragment, null, createElement("i", null, "a"), createElement("i", null, "b"));
  }
  assert.strictEqual(renderToString(createElement("p", null, createElement(Pair, null))), "<p><i>a</i><i>b</i></p>");
});
