# Review List

Questions I could not answer yet. The `/daily-review` skill reads this file and quizzes me on what is due. `/explain-check` and `/project-story` add new rows here.

How the schedule works:
- Correct answer: streak goes up by 1. Next review is 3 days after streak 1, 7 days after streak 2. After streak 3 the question retires.
- Partly right: streak stays, review again tomorrow.
- Missed: streak resets to 0, review again tomorrow.

## Active

| # | Question | Topic | Added | Streak | Next review | Last result |
|---|---|---|---|---|---|---|
| 1 | What is hoisting, step by step? What does JavaScript put in memory for `var`, `let`, `const` and a function declaration before line 1 runs? | JavaScript 01 variables, scope and hoisting | 2026-12-03 | 0 | 2026-12-12 | partly 2026-12-11: var undefined and function right, let/const said "empty slot" not null, still missing that let/const cannot be read early |
| 2 | Both `var` and `let` are hoisted. Why does reading `var` early give `undefined` but reading `let` early throw a `ReferenceError`? What is the temporal dead zone? | JavaScript 01 variables, scope and hoisting | 2026-12-03 | 0 | 2026-12-12 | partly 2026-12-11: scan, var undefined and let empty slot with ReferenceError right, did not name the temporal dead zone |
| 3 | `const user = { name: "Ana" }`. Does `user.name = "Budi"` work? Does `user = {}` work? What does `const` really lock? | JavaScript 01 variables, scope and hoisting | 2026-12-03 | 1 | 2026-12-07 | correct 2026-12-04: object lives outside the slot; Q3 wording a bit loose (slot locked, not the object) |
| 4 | A `var` is made inside an `if`, and another inside a function. Where can each one be used, and how is `let` different? (function scope against block scope) | JavaScript 01 variables, scope and hoisting | 2026-12-03 | 1 | 2026-12-14 | correct 2026-12-11: var leaks out of an if inside the same function, let stays in its block. Named function scope and block scope |
| 5 | What problem did `let` and `const` fix? What does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` print, and why? | JavaScript 01 variables, scope and hoisting | 2026-12-03 | 0 | 2026-12-12 | partly 2026-12-11: right that var shares one slot and output is 3 3 3, did not say what let fixes (a new i for each loop round) |
| 6 | What does each choice cost (const does not freeze, var in old code, function hoisting and reading order), and where did you meet this in your own project? | JavaScript 01 variables, scope and hoisting | 2026-12-03 | 0 | 2026-12-12 | partly 2026-12-11: reading-order cost and project example right, const object example wrong (any new value for a const throws, the locked part is the arrow to the object, not the object) |
| 7 | `sayHi(); var sayHi = function () {};` What happens on line 1, and what is in the `sayHi` slot at that moment? How is that different from `function sayHi() {}` written below the call? | JavaScript 01 hoisting (function expression) | 2026-12-04 | 0 | 2026-12-05 | missed 2026-12-04 (explain-check): said it would call the function, needed two hints |
| 8 | Does hoisting really move your code to the top? If not, what does JavaScript do before line 1 runs? | JavaScript 01 hoisting | 2026-12-04 | 0 | 2026-12-05 | partly 2026-12-04 (explain-check): said "moving to top" |
| 9 | You look up `email` in a B-tree index. What is at the bottom of the tree, and how does the database get the full row? Does it turn the string into a number? | Database 09 indexes and B-trees | 2026-12-04 | 0 | 2026-12-05 | missed 2026-12-04 (mock interview): did not say leaf holds the row address, guessed string to number |
| 10 | A list of 50 orders each shows its customer. How many queries run if you load the customer one by one, and how do you fix it? | Database 12 N+1 queries | 2026-12-04 | 0 | 2026-12-05 | partly 2026-12-04 (mock interview): did not name N+1 or count 1 plus 50 |
| 11 | Query: `WHERE customer_id = ? ORDER BY created_at DESC LIMIT 20` on 20M rows. Which index do you create, and why that order of columns? | Database 10 composite indexes | 2026-12-04 | 0 | 2026-12-05 | missed 2026-12-04 (mock interview): said order_id |
| 12 | How do you add a `NOT NULL` column to a 50M row table with no downtime? How big should each backfill batch be? | Database 19 zero downtime migrations | 2026-12-04 | 0 | 2026-12-05 | partly 2026-12-04 (mock interview): batch of 1 million too big, no NOT NULL steps |
| 13 | Why should you not create a component inside another component? What goes wrong with its state, and what does React do on each render? | React 01 components and JSX | 2026-12-15 | 0 | 2026-12-16 | partly 2026-12-15 (lesson 01 explain-back): said do not nest, did not say why |
| 14 | When you call a setter from state, which components redraw? Where should that state live to keep the redraw small? | React 02 props and state | 2026-12-15 | 0 | 2026-12-16 | partly 2026-12-15 (lesson 02 explain-back): callback and dashboard example right, redraw scope and state placement vague |
| 15 | Render or commit: which step only calculates, and which step writes to the real page? What makes a child run again when its props stay the same? | React 03 rendering and reconciliation | 2026-12-16 | 0 | 2026-12-17 | partly 2026-12-16 (lesson 03 explain-back): trigger and ZWS list right, render and commit mixed up |
| 16 | When is an index key fine, and why is a random key never good? Name the tradeoff, not only the problem. | React 04 lists and keys | 2026-12-18 | 0 | 2026-12-19 | partly 2026-12-18 (lesson 04 explain-back): problem and ZWS id example right, mechanism vague, tradeoff missing |
| 17 | What does `useState` keep, and why does `setN(5)` not change `n` in the same handler? What does a state change redraw? | React 05 useState | 2026-12-18 | 0 | 2026-12-19 | partly 2026-12-18 (lesson 05 explain-back): ZWS cart example right, "outside and redraw" vague, tradeoff missing |
| 18 | Two fetches start for category A then B, and A's answer arrives last. What goes wrong, and what does the cleanup flag do? Does the request stop? | React 06 useEffect | 2026-12-18 | 0 | 2026-12-19 | partly 2026-12-18 (lesson 06 explain-back): dependency tradeoff right, race said "gets the latest" (wrong), mechanism vague |
| 19 | A plain `let` and a `useRef` both sit in a component. After a redraw, which one still has its value, and why does changing `ref.current` not redraw the screen? | React 07 useRef | 2026-12-21 | 0 | 2026-12-22 | partly 2026-12-21 (lesson 07 explain-back): problem and ZWS example right, mechanism vague ("set the const"), redraw tradeoff vague |
| 20 | When do you pick state and when do you pick a ref? Give one case for each. | React 07 useRef | 2026-12-21 | 0 | 2026-12-22 | partly 2026-12-21 (lesson 07 explain-back): ref for data before submit right, state side not covered, screen-does-not-show tradeoff missing |
| 21 | Does `useMemo` stop the component from running again? What does it stop, and why does a new array in props make a memo child draw? | React 08 useMemo and useCallback | 2026-12-21 | 0 | 2026-12-22 | partly 2026-12-21 (lesson 08 explain-back): tradeoff right, said it stops redraw (wrong), ZWS example said memo component not useMemo |
| 22 | `const list = useMemo(() => [1, 2, 3], [num])` does not read num. What should the dependency list be, and what is the cost of using useMemo everywhere? | React 08 useMemo and useCallback | 2026-12-21 | 0 | 2026-12-22 | partly 2026-12-21 (lesson 08 explain-back): mechanism vague, unneeded dependency not spotted |
| 23 | Two components call the same custom hook, and A is clicked. What changes in B, and why? What must you do so both show one value? | React 09 custom hooks | 2026-12-22 | 0 | 2026-12-23 | partly 2026-12-22 (lesson 09 explain-back): problem right, "own box" right, sharing via parent not stated clearly, Context not named |
| 24 | Name the two rules for a custom hook: how it is named, and where you call it. What can you call inside it? | React 09 custom hooks | 2026-12-22 | 0 | 2026-12-23 | partly 2026-12-22 (lesson 09 explain-back): not covered in the explanation |

## Retired

| Question | Topic | Retired on |
|---|---|---|
