// Lesson 01: Components and JSX. Do the tasks, then run:
//   node --test learn/react/practice/01-jsx-to-elements.test.js
//
// You will build a tiny React in plain JavaScript (no install needed):
//   createElement  : what a JSX tag turns into (a plain object)
//   renderToString : what React does with those objects (calls your functions)

// Given: changes the five special characters so text is safe inside HTML.
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Given: the type of an empty wrapper, like <>...</> in JSX.
const Fragment = Symbol("Fragment");

// 1. createElement(type, props, ...children)
//    JSX like <h1 className="big">Hi {name}</h1> becomes
//    createElement("h1", { className: "big" }, "Hi ", name).
//    Return a plain object { type, props }. Rules for props:
//      - props can be null. Then use an empty object.
//      - do not change the object that was passed in. Make a copy.
//      - no children: do not add a "children" key.
//      - one child: props.children is that child itself (not an array).
//      - two or more children: props.children is an array of them.
function createElement(type, props, ...children) {
  // TODO
}

// 2. renderToString(node), part one: text and plain tags.
//    node can be:
//      - a string or a number: return it with escapeHtml.
//      - null, undefined, true or false: return "" (React draws nothing).
//      - an array: render each item and join them with "".
//      - an element whose type is a string, like "h1":
//        return "<h1 attributes>" + rendered children + "</h1>".
//        Every prop except children becomes name="value", with a space before it.
//        The prop className is written as class. Escape the values with escapeHtml.
//        Example: { type: "p", props: { className: "x", children: "Hi" } } gives
//        <p class="x">Hi</p>
function renderToString(node) {
  // TODO
}

// 3. Same function, part two: components.
//    If element.type is a FUNCTION, call it with element.props. It returns
//    another node. Render that node. (This is what React does. The function is
//    NOT called when you write the tag, only when React renders.)

// 4. Same function, part three: Fragment.
//    If element.type is Fragment, render only its children, with no tag around.

module.exports = { createElement, renderToString, Fragment, escapeHtml };
