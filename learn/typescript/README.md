# TypeScript

Types on top of JavaScript: how the compiler thinks, and how to model real data safely.

**Why it matters in interviews:** Senior interviews ask how you type an API response, when to use generics, and why any is dangerous. You use TypeScript daily, so the goal is to explain what you already do.

## The map

How the lessons connect. Learn left to right.

```mermaid
graph LR
    A["Basic types"] --> B["Unions and narrowing"]
    B --> C["Generics"]
    C --> D["Utility types"]
    D --> E["Mapped and conditional types"]
```

## Lessons, one concept per file

Each lesson is one small file made from [the lesson template](../../templates/lesson-template.md): picture first, a code trace, practice, links to watch and play, and an explain it back section.

Status: `planned` (not written yet), `ready` (written, not studied), `learning`, `can explain` (passed explain-check).

### Basics

| # | Lesson | You will understand | Status |
|---|---|---|---|
| 01 | [Why TypeScript and how it compiles](01-why-typescript-and-how-it-compiles.md) | types disappear at runtime, what tsc actually does, why data from outside still needs checking | ready |
| 02 | [Basic types and inference](02-basic-types-and-inference.md) | string, number, arrays, tuples, literal types, and when you do not need to write types | ready |
| 03 | [Type vs interface](03-type-vs-interface.md) | the real differences and when to pick each | ready |
| 04 | [Union types and narrowing](04-union-types-and-narrowing.md) | string | number, typeof, in, and discriminated unions with an exhaustive check | ready |

### Core ideas

| # | Lesson | You will understand | Status |
|---|---|---|---|
| 05 | [Generics](05-generics.md) | functions and types that work for many types, with constraints | ready |
| 06 | [Utility types](06-utility-types.md) | Partial, Pick, Omit, Record, ReturnType, and how they are built | ready |
| 07 | [any, unknown and never](07-any-unknown-and-never.md) | why unknown is safer than any, and where never shows up | ready |
| 08 | [Type guards and assertion functions](08-type-guards-and-assertion-functions.md) | custom is checks and asserts | ready |

### Senior level

| # | Lesson | You will understand | Status |
|---|---|---|---|
| 09 | Mapped and conditional types `09-mapped-and-conditional-types.md` | building new types from old ones | planned |
| 10 | Typing API data end to end `10-typing-api-data-end-to-end.md` | from Prisma or GraphQL types to React props | planned |
| 11 | tsconfig and strict mode `11-tsconfig-and-strict-mode.md` | the flags that matter and why | planned |

**To make the next lesson:** in a chat with this folder open, say `/learn typescript 01` to learn it live with Claude, or ask "make lesson typescript 01" and the `research-material` agent writes the file. When a lesson file exists, its row becomes a link and the status changes to `ready`.

## Pages you can move

- [From TypeScript to JavaScript](visuals/01-from-ts-to-js.html) - lesson 01: check the types, erase them, run the code, and see why bad data still crashes.
- [Narrowing step by step](visuals/04-narrowing-steps.html) - lesson 04: watch the compiler's belief about a variable get smaller after each check.
- [Fill in T](visuals/05-generics-fill-in-t.html) - lesson 05: watch a generic function get its type from each call.
- [One type, many shapes](visuals/06-utility-types-reshape.html) - lesson 06: reshape one User type with Pick, Omit and Partial.
- [any vs unknown](visuals/07-any-vs-unknown.html) - lesson 07: walk one typo through any and through unknown.
- [A guard narrows](visuals/08-guard-narrows.html) - lesson 08: see the compiler's belief change after a guard returns true.

## Guides already here

Longer material for hands-on practice and revision.

- [TypeScript coding workbook](typescript-coding-workbook.md) - 16 coding tasks in 4 levels (shapes, narrowing, generics, utility types and API data). You write the code, tests run it and the real `tsc` checks your types. Hints and answers are hidden.

## Practice

Exercises are in [`practice/`](practice/). Run `cd learn/typescript/practice && npm install`, then `node --test 01-types-vanish.test.ts` (and the same for 02 to 08). The workbook files are `workbook-1-shapes`, `workbook-2-narrowing`, `workbook-3-generics` and `workbook-4-utility-and-api`. Tests run your file with Node's built-in type stripping and also run the real `tsc` in strict mode.

## Watch and play

Trusted places to see the ideas, not only read them. Each lesson adds its own checked video and visualizer links.

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) - the official guide
- [TypeScript Playground](https://www.typescriptlang.org/play) - type code and see errors and the compiled JavaScript side by side
- [roadmap.sh TypeScript](https://roadmap.sh/typescript) - visual map of the topics
