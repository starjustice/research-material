# JavaScript: what to know first

**Written:** 2026-11-25 · **For:** Software Engineer and Senior Software Engineer interviews

This page is a short map of the 11 JavaScript lessons. JavaScript fundamentals are asked in almost every frontend, full stack and Node interview, so every lesson here is worth knowing. The stars only tell you what to learn first.

**How to read the stars.** This is my judgement of how often each topic is asked.

- ★★★ Asked in almost every interview, often as "what does this code print?". Learn these first.
- ★★ Often asked. Learn these second.

## ★★★ Learn these first

| Lesson | Say this in the interview | Common trap |
|---|---|---|
| [11 The event loop](11-the-event-loop.md) | JavaScript does one thing at a time. Sync code runs first, then all microtasks (promises), then one task (a timer). After each task the loop checks microtasks again. | A timer of 0 ms means "at least 0 ms", not "now". A long loop blocks everything, including clicks. |
| [05 Closures](05-closures.md) | A function carries a link to the box where it was made. The box stays alive as long as something points at it. Two counters made by the same function do not share `count`. | The link is to the box, not a copy of the value. `var` in a loop shares one box, `let` gives each pass its own. In React this is a stale closure. |
| [01 Variables, scope, hoisting](01-variables-scope-and-hoisting.md) | Before line 1 runs, JavaScript makes a slot for every name (hoisting). A `var` slot starts as `undefined`. A `let` or `const` slot is locked until its line, and reading it early throws a `ReferenceError`. | Your code does not move. `const` locks the name, not the inside of an object. |
| [06 this, call, apply, bind](06-this-call-apply-and-bind.md) | `this` is decided by how the function is called, not where it is written. Arrow functions take `this` from where they were made. | Copy a method out and the dot stays behind, so `this` is lost. Call has commas, apply has an array, bind is for before. |
| [03 Reference vs copy](03-reference-vs-copy.md) | `=` copies what is in the slot. For an object, that is an arrow. Spread is a shallow copy. Use `structuredClone` for a deep copy. | Two objects with the same content are still not `===`. In React, never change state in place. |
| [09 Arrays and higher order functions](09-arrays-and-higher-order-functions.md) | `map` and `filter` return a new array. `reduce` folds into one value, so always give it a start value. Be ready to write them yourself. | `sort` and `reverse` change the original array. `sort()` with no function sorts as text, so `[10, 9, 1]` becomes `[1, 10, 9]`. `forEach` does not wait for async callbacks. |

## ★★ Learn these second

| Lesson | Say this in the interview | Common trap |
|---|---|---|
| [02 Values, types, coercion](02-values-types-and-coercion.md) | Use `===` everywhere. Change types yourself with `Number()` or `String()`. 8 values are falsy: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. | `typeof null` is `"object"`. `[] == false` is true, but `[]` is also truthy. |
| [04 Functions](04-functions.md) | A function is a value (first-class). Declarations work before their line. Arrow functions and expressions do not. | Pass `fn`, not `fn()`. An arrow with braces needs `return`. |
| [07 Objects and prototypes](07-objects-and-prototypes.md) | Reading a property walks up the prototype chain. Writing always changes the object you wrote on. Put data on each object and functions on the prototype. | A typo like `user.nmae` gives `undefined`, not an error. Use `Object.hasOwn`. |
| [08 Classes](08-classes.md) | A class is a function. Its methods sit on one shared prototype. `extends` links prototypes. Call `super()` before `this`. `#field` is really private. | `_balance` is only a polite sign. Class methods lose `this` too when passed around. |
| [10 Destructuring, spread, rest](10-destructuring-spread-and-rest.md) | Same three dots, two directions: left side collects (rest), right side expands (spread). Later keys win. | A spread copy is shallow. A default fills in only for `undefined`, and `??` also covers `null`. |

## The 6 questions most likely to come up

The answer is short and is the one to say out loud first. Open the lesson in brackets when you need the full picture.

| # | Question | Short answer |
|---|---|---|
| 1 | "What does this code print?" with `setTimeout` and promises. (11) | Go in order. Sync code runs first. Then all microtasks (promise callbacks) run. Then one task (a timer) runs, and after each task the microtasks drain again. A timer of 0 ms means "at least 0 ms", not "now". Say out loud what each queue holds at each step. |
| 2 | "What is a closure? Give an example and a use." (05) | A function carries a link to the box (scope) where it was made. The box stays alive as long as something points at it. Example: `makeCounter()` returns a function that keeps its own `count`, and two counters do not share it. Use it for private state and callbacks. In React, the same idea causes the stale closure bug. |
| 3 | "`var`, `let`, `const`, and hoisting." (01) | Before line 1 runs, JavaScript makes a slot for every name. A `var` slot starts as `undefined`. A `let` or `const` slot is locked until its line, and reading it early throws a `ReferenceError`. Your code does not move. `const` locks the name, not the inside of an object. Use `const` by default, and `let` when the value must change. |
| 4 | "How does `this` work? What do call, apply and bind do?" (06) | `this` is decided by how the function is called, not where it is written. An arrow function takes `this` from where it was made. `call` runs the function now with a chosen `this` and arguments with commas. `apply` is the same with an array. `bind` gives back a new function to run later. Copy a method out of its object and the dot stays behind, so `this` is lost. |
| 5 | "Shallow vs deep copy. Why did my React state not update?" (03) | `=` copies what is in the slot. For an object, that is an arrow to the same object. Spread makes a shallow copy: nested objects are still shared. Use `structuredClone` for a deep copy. React compares by reference, so if you change state in place, it is still the same arrow and React sees no change. Make a new object instead. |
| 6 | "Write `map`, `filter` or `reduce` yourself." (09) | Loop over the array. `map` pushes `fn(item, index)` into a new array. `filter` pushes the item only when `fn` returns true. `reduce` starts with the start value, then sets `acc = fn(acc, item)` for each item and returns `acc`. Always give `reduce` a start value, and do not change the original array. |

## More questions to practice

Short questions with a short answer each. Say the answer out loud first, then check it. **Added 2026-12-02**, adapted from a study guide I liked ([source](https://claude.ai/artifact/YLAub8pjgiUqLUDjENoFFx)) and reworded in plain English. They become flashcards on the Cards page.

| # | Question | Short answer |
|---|---|---|
| 1 | "JavaScript has one thread. How does it do slow work like network calls?" (11) | Your code runs one piece at a time. The browser or Node does the slow work (timers, network, files) on its own, then puts a callback in a queue. The event loop runs that callback when your own code is finished. |
| 2 | "Why does `setTimeout(fn, 0)` not run right away?" (11) | It puts `fn` in the task queue, so it waits for the current code and for every promise callback first. Browsers also wait about 4 ms on nested timers. A 0 means "as soon as possible", not "now". |
| 3 | "Microtask or task: what is the difference?" (11) | Microtasks (promise callbacks, code after `await`) all run after each task, before the next task or a repaint. Tasks (timers, clicks, I/O) run one at a time. That is why a promise always beats a timer. |
| 4 | "What does this print? `console.log(1); setTimeout(() => console.log(2)); Promise.resolve().then(() => console.log(3)); console.log(4)`" (11) | `1 4 3 2`. Sync code first (1 and 4), then the promise callback (3), then the timer (2). Say what each queue holds at each step. |
| 5 | "What if promise callbacks keep adding more promise callbacks?" (11) | The microtask queue never gets empty, so timers, clicks and drawing never run, and the page freezes like an infinite loop. A long sync loop does the same. Split the work up or move it to a Web Worker. |
| 6 | "How do you run async calls in parallel, not one after another?" (11, 09) | `await` inside a `for` loop runs them one by one. Start them all, then wait together: `await Promise.all(ids.map(getUser))`. `all` fails on the first error, `allSettled` reports every result, `race` takes the first to finish, `any` takes the first success. |
| 7 | "Explain the `var` loop bug. How do you fix it?" (01, 05) | `var` makes one `i` for the whole function, so every callback sees the last value (`3 3 3`). Fix: use `let`, which makes a new `i` on each round. The old fix is to wrap the call in a function that takes the current value. |
| 8 | "What is the temporal dead zone?" (01) | The gap between the start of a block and the line with `let` or `const`. The name exists but is locked, so reading it throws a `ReferenceError`. It catches use-before-declare bugs that `var` hides. |
| 9 | "Can a closure cause a memory leak?" (05) | Yes. A closure keeps its outer variables alive as long as the closure itself can be reached. A forgotten listener or `setInterval` that holds a big object keeps that object in memory. Remove listeners and clear timers when you are done. |
| 10 | "When should you not use an arrow function?" (06, 04) | As an object method that needs `this` to be the object, as a constructor (arrows cannot use `new`), and when you need `arguments`. Arrows are good for callbacks inside a method, where you want the outer `this`. |
| 11 | "Write your own `bind`." (06) | Return a new function that calls the original with `apply`, using the saved `this` and the saved arguments first: `fn.apply(ctx, [...preset, ...args])`. Real `bind` also works with `new`, so mention that for extra credit. |
| 12 | "`__proto__` or `prototype`?" (07) | `prototype` is a property on a function: the object its instances will inherit from. `__proto__` is the link on every object to what it inherits from. So `new Dog().__proto__ === Dog.prototype`. Prefer `Object.getPrototypeOf`. |
| 13 | "What does `new` do, step by step?" (07, 08) | Four steps: make an empty object, link it to `Fn.prototype`, run `Fn` with `this` set to that object, and return the object (unless `Fn` returns a different object). |
| 14 | "Is a `class` different from a constructor function?" (08) | Same model underneath: a function plus a prototype. The differences: class code is always strict, you must call it with `new`, it is locked until its line (like `let`), its methods are not enumerable, and `extends`, `super` and `#private` work cleanly. |
| 15 | "Is JavaScript pass by value or pass by reference?" (03) | Always by value, but for an object the value is an arrow to the object. Changing the object inside a function changes it for the caller. Giving the parameter a new value does not. |
| 16 | "Shallow copy or deep copy? How do you make each?" (03) | A shallow copy covers the top level only: spread, `Object.assign`, `slice`. A deep copy covers every level: `structuredClone` (handles dates, maps, sets and loops, but not functions). `JSON.parse(JSON.stringify(x))` is the old trick and loses dates, `undefined`, functions and maps. |
| 17 | "How do you compare two objects by content?" (03) | `===` compares the arrow, not the content. Write a deep equal (same keys, then compare each value), or use a tested helper: `util.isDeepStrictEqual`, Lodash `_.isEqual`, or `toEqual` in tests. `JSON.stringify` breaks when the key order differs. |
| 18 | "Name the falsy values." (02) | `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. The trap: `if (count)` treats a real `0` as missing. |
| 19 | "`\|\|` or `??` for a default value?" (02) | `a \|\| b` uses `b` for any falsy `a`, so `0` and `""` get replaced. `a ?? b` uses `b` only for `null` and `undefined`. For `volume = input ?? 50`, `??` is usually what you want. |
| 20 | "Is there a good reason to use `==`?" (02) | One: `x == null` checks for `null` and `undefined` in one go. Everywhere else use `===`. |

## The pattern behind every answer

Answer in four parts: the problem it solves, how it works (a simple picture), the tradeoff, and an example from your own work. This is the method from [study method and weekly plan](../../my-learning/study-method-and-weekly-plan.md).

## Practice

- Each lesson has a quiz in `learn/javascript/quiz/` and runnable exercises in `learn/javascript/practice/`. The first quiz with all question types is lesson 11.
- The [JavaScript cheat sheet](javascript-cheatsheet.html) is a good last read before an interview.

## Honest notes

- This page only compresses the lessons' "Remember" lines. If it disagrees with a lesson, the lesson is right.
- Promises and async/await are covered through the event loop (lesson 11). There is no separate promises lesson yet.
