// Lesson 13: Performance. The checks behind memo, useMemo and a virtual list, in plain JavaScript.
//
// No React needed. Run the tests with:
//   node --test learn/react/practice/13-memo-tools.test.js
//
// TASK 1: shallowEqual(a, b)
//   a and b are props objects. Return true when they have the same keys
//   and each value is the same by Object.is. This is the check memo uses.
//   Do not look inside nested objects: { s: {} } and { s: {} } are NOT equal.
//
// TASK 2: memoOne(fn)
//   Return a new function. When it is called, it runs fn only if the
//   arguments changed since the last call (same count, each the same by
//   Object.is). Otherwise it gives back the last result. This is useMemo
//   with one slot.
//
// TASK 3: visibleRange(scrollTop, viewHeight, rowHeight, rowCount, overscan)
//   A virtual list. All rows are rowHeight pixels high. The window shows
//   viewHeight pixels, starting scrollTop pixels down.
//   Return { first, last }: the first and last row index to draw, including
//   overscan extra rows on each side, never below 0 or above rowCount - 1.
//   A row counts as seen if any part of it is in the window.
//   With rowCount 0, return { first: 0, last: -1 }.

function shallowEqual(a, b) {
  throw new Error("shallowEqual is not written yet");
}

function memoOne(fn) {
  throw new Error("memoOne is not written yet");
}

function visibleRange(scrollTop, viewHeight, rowHeight, rowCount, overscan) {
  throw new Error("visibleRange is not written yet");
}

module.exports = { shallowEqual, memoOne, visibleRange };
