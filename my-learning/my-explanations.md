# My Explanations

My own best explanations of each topic, tidied up after `/explain-check`. Read these before an interview. They are in my words, so they are easy to say out loud.

Each entry: Problem, How it works, Tradeoff, My example.

## Hoisting (2026-12-04)

**Problem:** Without hoisting, JavaScript would not know a name exists until the line that makes it. A helper function written at the bottom of a file could not be used above it.

**How it works:** Your code does not move. Before line 1 runs, JavaScript reads the whole scope and makes a slot for each name. What goes in the slot depends on the kind:
- `var` gets `undefined`.
- A function declaration gets the whole function, so you can call it early.
- `let`, `const` and `class` get an empty slot. Reading it before its line throws an error. This gap is the temporal dead zone.
- `var sayHi = function () {}` is a `var`. The slot holds `undefined` until that line runs, so calling `sayHi()` early throws `TypeError: sayHi is not a function`.

**Tradeoff:** Hoisting lets you call a function before you write it, but it makes code hard to read when the function is far away, for example a helper that is exported and used in another file. `var` gives a quiet `undefined` instead of an error, so mistakes hide.

**My example:** (fill in a real moment from DBO, Unloan, ZWS or Skyworx)
