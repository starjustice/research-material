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

## Context (2026-12-30)

**Problem:** A value is needed far down the tree. Passing it through every layer makes the middle layers carry it, and a rename means editing all of them.

**How it works:** I make a context with `createContext`. A provider wraps the tree and gives it a value. Any component under the provider reads it with `useContext`. With no provider above, the component gets the default.

**Tradeoff:** The state must be managed in one place. When the value changes, every component that reads it draws again, even inside `memo`. Context cannot pick one field. So rare values, like the signed in user, fit Context. Values that change often, like typed input, need another tool.

**My example:** In Unloan, a global context keeps form values for validation on several screens. I need to check how often those values change: on submit, or on every key press.

## React 12: State management choices (2026-12-31)

**Problem:** A fetch inside a component runs again every time the component mounts again, for example when you go back to a page. The same data is fetched again even when it has not changed.

**How it works:** A cache keeps the result of the first fetch in the running app's memory. The next request for the same key gets that copy. After an insert, the app marks the copy as invalid (invalidate), so the next read fetches again.

**Tradeoff:** The app must know when to fetch again. If it does not, the screen shows old data.

**My example:** In Unloan, the home page uses cached data. When the user goes back from the form, it does not fetch again. It fetches only after a save action.
