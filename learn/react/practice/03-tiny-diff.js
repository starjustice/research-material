// Lesson 03: Rendering and reconciliation. Build a tiny "compare old and new" step, then run:
//   node --test learn/react/practice/03-tiny-diff.test.js
//
// An element is a plain object: { type, props, children }.
// A text child is just a string. Use h() to build elements.
//
// diff(oldNode, newNode, path = "0") returns a list of patches (changes to make).
// The path says where: "0" is the root, "0.1" is the second child of the root,
// "0.1.0" is the first child of that child. Compare children by position.
//
// The rules, the same ones React uses for a quick compare:
// - Both are strings and differ:  { op: "text", path, value: newString }
// - Nothing before, something now: { op: "add", path, node: newNode }
// - Something before, nothing now: { op: "remove", path }
// - Different type (or string against element): { op: "replace", path, node: newNode }
//   and do NOT look inside. Everything under the old element is thrown away, so its state is lost.
// - Same type: compare props, then children.
//   * For each prop in newNode.props that is new or has a different value:
//     { op: "prop", path, name, value }
//   * For each prop only in oldNode.props: { op: "prop", path, name, value: undefined }
//   * Then compare children one by one, from index 0 up to the longer list.
//     The child path is path + "." + index.
// - Patches come in the order you find them (props first, then each child in order).
// - Never change oldNode or newNode.

function h(type, props, ...children) {
  return { type, props: props || {}, children };
}

function diff(oldNode, newNode, path = "0") {
  // TODO
}

module.exports = { h, diff };
