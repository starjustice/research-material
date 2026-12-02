# TypeScript: what to know first

**Written:** 2026-11-27 · **For:** Software Engineer and Senior Software Engineer interviews · **Source:** lessons 01 to 08 of this folder (checked with `tsc` 7.0.2, 2026-11-27 and 2026-12-02)

This page is a short map of what interviewers ask about TypeScript. You use it every day, so expect questions about *why*, not only *how*. Use these lines to explain what you already do.

**How to read the stars.** This is my judgement of how often each topic is asked.

- ★★★ Asked in almost every TypeScript interview.
- ★★ Often asked.
- ★ For depth.

## ★★★ Learn these first

| Topic | Say this in the interview | Common trap |
|---|---|---|
| Types vanish at run time ([lesson 01](01-why-typescript-and-how-it-compiles.md)) | The compiler checks types before the code runs, then removes them. The running program is plain JavaScript. | Thinking a type protects you from bad data. `JSON.parse` returns whatever was in the text, and `as User` checks nothing. |
| Check outside data at the border ([lesson 01](01-why-typescript-and-how-it-compiles.md)) | Data from `fetch`, JSON, storage or a form must be checked once, where it comes in. After that the type is true. | Saying "tsc passes, so it works". It only means the types agree with each other. |
| Narrowing and unions ([lesson 04](04-union-types-and-narrowing.md)) | A union is one of several types. A check (`typeof`, `in`, `===`, `Array.isArray`) makes it smaller inside that branch. | Truthiness is not "has a value": `0` and `""` are falsy. |
| Discriminated unions ([lesson 04](04-union-types-and-narrowing.md)) | Give each member a `kind` field with one exact word, `switch` on it, and put `assertNever` in the default. A new kind becomes a compile error. | Forgetting the default, so a new kind is silently ignored. |
| `type` vs `interface` ([lesson 03](03-type-vs-interface.md)) | Both describe object shapes and both vanish at run time. Only `type` can name a union, tuple or mapped type. Only `interface` merges. | Claiming they are very different. Most of the time pick one rule for the team. |
| Generics ([lesson 05](05-generics.md)) | `T` is a blank that each call fills in, usually from the arguments, and the result keeps that type. A constraint (`T extends ...`) limits what can fill the blank. | Using `any` instead of `T`: it lets every type in but forgets which one came in. Also `T` used only once, which does nothing. |
| `unknown` vs `any` ([lesson 07](07-any-unknown-and-never.md)) | `any` switches checking off and spreads. `unknown` is a locked box: you must check it before use. `never` is the type with no values. | Using `as User` on network data. It is a promise, not a check. |
| Type guards ([lesson 08](08-type-guards-and-assertion-functions.md)) | A helper that returns `boolean` does not narrow. `v is User` makes the compiler trust your check, and `asserts v is User` throws on a wrong value. | A guard that says true too easily. The compiler never checks its body, so it is a lie and the crash comes later. |

## ★★ Learn these second

| Topic | Say this in the interview |
|---|---|
| Inference ([lesson 02](02-basic-types-and-inference.md)) | The compiler works out the type from the first value. Write types on function parameters, empty arrays and objects. Let it infer the rest. |
| `let`, `const` and `as const` ([lesson 02](02-basic-types-and-inference.md)) | `const` keeps the exact value, `let` keeps the wide type. `as const` keeps exact values inside an object and makes them read-only. |
| `any` ([lesson 02](02-basic-types-and-inference.md), [07](07-any-unknown-and-never.md)) | `any` switches checking off, so a wrong call compiles and crashes later. Prefer `unknown` and narrow it. |
| Utility types ([lesson 06](06-utility-types.md)) | Do not retype a type. Build create, update and list shapes from one `User` with `Omit`, `Partial` and `Pick`. They follow when the original changes. |
| Inferred predicates and `filter` ([lesson 08](08-type-guards-and-assertion-functions.md)) | `items.filter(isDefined)` gives `T[]` when `isDefined` is a guard. TypeScript 5.5 can infer a simple predicate for you. |
| Strict mode ([lesson 02](02-basic-types-and-inference.md)) | Strict mode is on by default since TypeScript 6.0. `undefined` is a type you must handle. |
| `extends` vs `&` ([lesson 03](03-type-vs-interface.md)) | `extends` shows a clash at the declaration. `&` hides it and turns the field into `never`. |
| `!` and `as` ([lesson 04](04-union-types-and-narrowing.md)) | They are promises from you, not checks. Use a real check so the compiler can help. |

## ★ For depth

- `tsc` can check, emit or both. `--noEmit` is check only. Make the build stop on type errors.
- TypeScript 7 is a native compiler. Node can run `.ts` files by removing types, but it does not check them.
- Mapped and conditional types, typing API data end to end, and tsconfig are planned lessons 09 to 11. Lesson 06 shows `Partial` as a one line mapped type.

## The questions most likely to come up

The answer is short and is the one to say out loud first. Open the lesson in brackets when you need the full picture.

| # | Question | Short answer |
|---|---|---|
| 1 | "Do types exist at run time? How do you validate an API response?" (lesson 01) | No. The compiler checks types before the code runs, then removes them, so the running program is plain JavaScript. `JSON.parse` returns whatever was in the text, and `as User` checks nothing. Check data once, where it comes in (`fetch`, JSON, storage, a form), with a type guard or a schema. After that check, the type is true. |
| 2 | "`type` or `interface`? What is the difference?" (lesson 03) | Both describe object shapes and both vanish at run time. Only `type` can name a union, a tuple or a mapped type. Only `interface` merges when you declare it twice. Most of the time, pick one rule for the team. Also know that `extends` shows a clash at the declaration, while `&` hides it and turns the field into `never`. |
| 3 | "What is a discriminated union, and how do you make a `switch` exhaustive?" (lesson 04) | A union where every member has a field (like `kind`) with one exact word. A `switch` on that field narrows each case. Put `assertNever(x)` in the default branch. `x` is only of type `never` if you handled every case, so a new kind becomes a compile error. |
| 4 | "`any` vs `unknown`?" (lesson 02, 07) | `any` switches checking off, so a wrong call compiles and crashes later. `unknown` accepts any value, but you must narrow it (`typeof`, `in`, a type guard) before you use it. Prefer `unknown`. `never` is the other end: no value can exist, as after a function that always throws. |
| 5 | "What does strict mode do?" (lesson 02) | It turns on a group of stricter checks, such as no implicit `any` and strict null checks. It is on by default since TypeScript 6.0. The big effect: `undefined` and `null` become types you must handle, so the compiler catches "cannot read property of undefined" before it runs. |

| 6 | "What is a generic, and when would you write one?" (lesson 05) | A generic is a function or type with a blank (`T`) that each call fills in, so the result keeps the caller's type. I write one when the same logic works for many types and the output type depends on the input, like `first<T>(items: T[]): T`. A constraint such as `T extends { length: number }` limits what is allowed. I avoid `any`, because it forgets the type. |
| 7 | "How do you avoid retyping a type for create and update?" (lesson 06) | Build the new shapes from one source type. `Omit<User, "id">` for create, `Partial<Omit<User, "id">>` for update, `Pick<User, "id" \| "name">` for a list row. If `User` changes, they change too. Watch the traps: `Partial` makes `{}` valid, and `Omit` on a union needs care. |
| 8 | "What is a type guard? What is an assertion function?" (lesson 08) | A function whose return type is `v is User`, so the compiler narrows `v` after it returns true. An assertion function is `asserts v is User`: it returns nothing and throws on a wrong value, and the rest of the scope is narrowed. The compiler never checks the body, so a wrong guard is a lie. For big shapes, use a schema library. |

## Honest notes

- Lessons 01 to 08 exist. Typing API data end to end (10) and mapped and conditional types (09) are still planned, and they are asked in senior rounds.
- TypeScript 7.0.2 was the latest on npm on 2026-11-27. The site's release notes pages stop at 6.0. Re-check the version if it matters.
- Use `/project-story` to prepare real stories about how you typed DBO, Unloan and ZWS. Do not invent details.
