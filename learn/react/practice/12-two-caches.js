// Lesson 12: State management choices. Two tiny data caches, in plain JavaScript.
//
// No React needed. Run the tests with:
//   node --test learn/react/practice/12-two-caches.test.js
//
// TASK 1: keyCache() returns an object with four methods.
//   set(key, value)   key is a list like ["post", 7]. Store the value. It is fresh.
//   get(key)          the stored value, or undefined.
//   invalidate(prefix) mark as stale every key that starts with prefix.
//                     invalidate(["post"]) matches ["post"], ["post", 7], ["post", 8].
//                     It does not match ["feed"].
//   isStale(key)      true if the key was invalidated, or if it is not stored.
//                     set() makes it fresh again.
//   Two keys are the same when JSON.stringify gives the same text.
//
// TASK 2: normalizedCache() returns an object with three methods.
//   write(rootKey, data)  data is an answer like { feed: [{ __typename: "Post", id: 7, likes: 10 }] }.
//                         Every object that has both __typename and id is stored ONCE,
//                         under "Post:7". If it is already stored, the new fields win and
//                         the old fields that are not in the new object stay.
//   read(rootKey)         build the answer back for that rootKey from the stored objects,
//                         so a change to "Post:7" shows in every answer that has it.
//                         undefined if the rootKey was never written.
//   ids()                 the list of stored object ids, like ["Post:7", "Post:8"].

function keyCache() {
  throw new Error("keyCache is not written yet");
}

function normalizedCache() {
  throw new Error("normalizedCache is not written yet");
}

module.exports = { keyCache, normalizedCache };
