// Lesson 04: Lists and keys. Match old items to new items by key.
//
// This is what React does with a list, in plain JavaScript.
// No React needed. Run the tests with:
//   node --test learn/react/practice/04-match-by-key.test.js
//
// TASK 1: matchByKey(oldKeys, newKeys)
//   oldKeys and newKeys are lists of keys, for example ["a", "b", "c"].
//   Return { kept, added, removed }:
//     kept    keys in both lists, in the order of newKeys
//     added   keys only in newKeys, in the order of newKeys
//     removed keys only in oldKeys, in the order of oldKeys
//   Keys must be unique inside one list. If a list has the same key
//   twice, throw an Error (React only warns, we are stricter).
//
// TASK 2: carryState(oldRows, newRows)
//   oldRows is a list like [{ key: "a", state: "hello" }].
//   newRows is a list like [{ key: "b" }].
//   Return the new rows as [{ key, state }].
//   A row whose key was in oldRows keeps that old state.
//   A row with a new key starts fresh: state is "" (empty text).

function matchByKey(oldKeys, newKeys) {
  throw new Error("matchByKey is not written yet");
}

function carryState(oldRows, newRows) {
  throw new Error("carryState is not written yet");
}

module.exports = { matchByKey, carryState };
