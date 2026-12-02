# 07. any, unknown and never

> **Subject:** TypeScript · **Lesson:** 07 · **Made:** 2026-12-02 · **Status:** ready
>
> **You will be able to:** say why `any` lets a typo reach the user, why `unknown` makes you check first, and where `never` shows up (a function that always throws, a leftover type, an impossible mix).
>
> **Before this:** [Union types and narrowing](04-union-types-and-narrowing.md) · **Next:** [Type guards and assertion functions](08-type-guards-and-assertion-functions.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 30 minutes for the cards.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- `any` means no checking. `unknown` means check before use. `never` means no value can exist.
- `any` switches the checker off for that value. A read on an `any` gives `any`, so it spreads.
- `unknown` takes every value but allows nothing until you check it.
- Open an `unknown` with a real check: `typeof`, `instanceof`, a guard or a schema. In strict mode `catch (e)` gives you an `unknown`.
- `never` is the type with no values: a function that never returns, a leftover after narrowing, or an impossible mix.
- `unknown` is the top: everything goes in, nothing comes out without a check. `never` is the bottom: nothing goes in, and it fits everywhere.
- Only `unknown` plus a real check proves anything. `as` and `any` are promises. Prefer `@ts-expect-error` to `@ts-ignore`, because it tells you when it is no longer needed.
- When the compiler complains, read the error. Fix the type or check the value. `any` hides the problem and does not remove it.
- `as User` on outside data is a lie, not a check. Check once where the data comes in, then trust the type.
- A function that always throws returns `never`, not `void`. Then the compiler knows the code after it is not reached.
<!-- quick-summary:end -->

## 1. The idea: three boxes in a mail room

A parcel arrives. `any` is a box with no lock: you use it, and nobody helps you. `unknown` is a locked box: you open it with a check, then you use it. `never` is an empty shelf: no parcel can ever be there.

```mermaid
graph TB
    D["Data from outside"] -->|typed any| A["Open box<br/>no help"]
    D -->|typed unknown| U["Locked box<br/>check first"]
    X["Impossible case"] -->|typed never| N["Empty shelf<br/>no value"]
```

Notice: `any` and `unknown` are about what you do not know. `never` is about what cannot happen. The mail room story stops there.

<details class="guess"><summary>🤔 Guess: which of the three types can hold the number 5? Press to check.</summary>

`any` and `unknown` can. `never` cannot hold any value. I ran `const n: never = 5` and tsc 7.0.2 reported `Type '5' is not assignable to type 'never'.`

</details>

> **Remember:** `any` means no checking. `unknown` means check before use. `never` means no value can exist.

<details class="more"><summary>📖 More detail: the words</summary>

- **`any`:** the Handbook says it is for when "you don't want a particular value to cause typechecking errors". The checker is switched off for that value.
- **`unknown`:** the Handbook says it "represents any value. This is similar to the any type, but is safer because it's not legal to do anything with an unknown value."
- **`never`:** the type with no values. The Handbook says it represents values "which are never observed".
- **Top type and bottom type:** two names for `unknown` and `never`. Card 6 shows why.

</details>

## 2. `any` switches the checker off, and it spreads

`JSON.parse` gives back `any`. So does `res.json()` after a `fetch`. A property read on an `any` gives `any` again, so the open box spreads to every line that touches it.

```mermaid
graph TB
    A["JSON.parse gives any"] --> B["user is any"]
    B -->|typo user.nmae| C["still any"]
    C -->|call toUpperCase| D["compiler says OK"]
    D --> E["Node crashes at run time"]
```

```ts
const text = '{"name":"Ana"}';
const user = JSON.parse(text);
// typo: nmae, not name
console.log(user.nmae.toUpperCase());
```

I ran it. tsc reported no error. Node printed `TypeError: Cannot read properties of undefined (reading 'toUpperCase')`.

<details class="guess"><summary>🤔 Guess: how many errors does tsc report for this code? Press to check.</summary>

Zero. The compiler allows every property on an `any`. The typo is only found when a user runs the code.

</details>

> **Remember:** `any` switches the checker off for that value. A read on an `any` gives `any`, so it spreads.

<details class="more"><summary>📖 More detail: step by step, one bad value through any</summary>

| Step | What happens | Type the compiler believes | Real value at run time |
|---|---|---|---|
| 1 | `JSON.parse(text)` is typed to give `any` | `user` is `any` | not made yet |
| 2 | you write `user.nmae` (typo) | `any` | not made yet |
| 3 | the compiler allows any property and gives `any` again | `user.nmae` is `any` | not made yet |
| 4 | `.toUpperCase()` is allowed too | tsc reports 0 errors | not made yet |
| 5 | Node runs it | the types are gone | `user` is `{ name: "Ana" }`, `user.nmae` is `undefined` |
| 6 | Node calls `.toUpperCase()` on `undefined` | no help | `TypeError`, a crash |

**Step through it yourself:** [any or unknown: one bad value](visuals/07-any-vs-unknown.html). Press Next on the "any" tab and watch who notices the typo.

Three more facts, all from runs with tsc 7.0.2:

- `any` also pours into typed variables. `const age = JSON.parse('{"age":"30"}').age; const n: number = age;` compiles. At run time `typeof n` is `"string"`.
- Math stops the spread: `age * 2` has the type `number`, not `any`.
- `any` also appears by accident when no type can be worked out. The flag `noImplicitAny` turns that into an error. The Handbook says to use it to flag an implicit `any`.

</details>

## 3. `unknown`: a locked box

`unknown` accepts every value, like `any`. But the compiler allows nothing on it until you check. Compare the two on the same lines.

| You write | on `any` | on `unknown` |
|---|---|---|
| `x.name` | allowed | error TS18046 |
| `x()` | allowed | error TS18046 |
| `const s: string = x` | allowed | error TS2322 |
| `const u: unknown = x` | allowed | allowed |
| `x === 5` | allowed | allowed |

```ts
const user: unknown = JSON.parse(text);
// error TS18046: 'user' is of type 'unknown'.
console.log(user.nmae.toUpperCase());
```

<details class="guess"><summary>🤔 Guess: you change only <code>const user</code> to <code>const user: unknown</code>. What happens to the typo line? Press to check.</summary>

tsc stops it with `error TS18046: 'user' is of type 'unknown'.` The build is red before anything runs. The typo can no longer reach the user.

</details>

> **Remember:** `unknown` takes every value but allows nothing until you check it.

<details class="more"><summary>📖 More detail: why it was added</summary>

The TypeScript 3.0 release notes say: "`unknown` is the type-safe counterpart of `any`. Anything is assignable to `unknown`, but `unknown` isn't assignable to anything but itself and `any` without a type assertion or a control flow based narrowing. Likewise, no operations are permitted on an `unknown` without first asserting or narrowing to a more specific type."

The equality checks `===` and `!==` are the exceptions: they are allowed on `unknown`. Math, property reads, calls and `new` are errors.

</details>

## 4. Four keys to open the box

You open an `unknown` with a check you write in normal code. The compiler follows the check, as in [lesson 04](04-union-types-and-narrowing.md).

| Key | Use it for | Example |
|---|---|---|
| `typeof` | text, number, boolean | `typeof x === "string"` |
| `instanceof` | a class like Error or Date | `x instanceof Error` |
| a guard function | an object with fields | `isUser(x)` (lesson 08) |
| a schema check | data from a server | a library that runs rules on the real value |

A **schema check** means a list of rules ("name is text, age is a number") that a library runs on the real data. A `catch (e)` is also `unknown` in strict mode, because anything can be thrown.

```ts
try {
  JSON.parse("{oops");
} catch (e) {
  // e is unknown here
  if (e instanceof Error) {
    console.log(e.message);
  }
}
```

Output on Node 22: `Expected property name or '}' in JSON at position 1 (line 1 column 2)`.

<details class="guess"><summary>🤔 Guess: why is <code>e.message</code> not allowed straight away inside this <code>catch</code>? Press to check.</summary>

JavaScript lets you throw anything, even a string: `throw "text"`. So `e` might not be an `Error` and might have no `message`. tsc says `'e' is of type 'unknown'.` The `instanceof Error` check proves it.

</details>

> **Remember:** open an `unknown` with a real check: `typeof`, `instanceof`, a guard or a schema. In strict mode `catch (e)` gives you an `unknown`.

<details class="more"><summary>📖 More detail: step by step, opening the box</summary>

| Step | Code | What the compiler believes | What tsc says |
|---|---|---|---|
| 1 | `const user: unknown = JSON.parse(text)` | `unknown` | fine |
| 2 | `user.nmae` | `unknown` | error TS18046, build stops |
| 3 | `typeof user === "object" && user !== null` | `object` | `user.name` is still an error |
| 4 | `"name" in user` | `object & Record<"name", unknown>` | `user.name` is allowed but `unknown` |
| 5 | `user.nmae` (typo again) | same | error: property `nmae` does not exist |
| 6 | `typeof user.name === "string"` | `user.name` is `string` | `toUpperCase()` is allowed |

At run time the same checks run on the real value. Bad data goes to your `else` branch and does not crash.

**Step through it yourself:** [any or unknown: one bad value](visuals/07-any-vs-unknown.html). Open the "unknown" tab.

The `object & Record<"name", unknown>` step comes from TypeScript 4.9, which made `in` narrow a property the type did not list. The flag behind `catch (e)` is `useUnknownInCatchVariables`. I ran strict mode with that one flag off and `e.message` compiled, so the flag is what makes `e` an `unknown`. The [flag page](https://www.typescriptlang.org/tsconfig/useUnknownInCatchVariables.html) shows the `instanceof Error` check.

</details>

## 5. `never`: no value can exist

`never` is the type of a place where nothing can arrive. It shows up in four places.

```mermaid
graph TB
    A["x is string or number"] -->|typeof string| B["x is number"]
    B -->|typeof number| C["x is never"]
```

| Where | Why no value fits |
|---|---|
| a function that always throws | nothing comes back |
| the leftover after narrowing | every case is handled |
| `assertNever(x: never)` | a new case becomes a compile error |
| `string & number` | no value is both |

```ts
function fail(msg: string): never {
  throw new Error(msg);
}
```

<details class="guess"><summary>🤔 Guess: <code>x</code> is <code>string | number</code>. Both <code>typeof</code> checks return early. What is <code>x</code> on the next line? Press to check.</summary>

`never`. I ran `const t: never = x` on that line and tsc was quiet. Both members are gone, so nothing is left.

</details>

> **Remember:** `never` is the type with no values: a function that never returns, a leftover after narrowing, or an impossible mix.

<details class="more"><summary>📖 More detail: how each one works</summary>

- **Always throws:** the Handbook says in a return type, `never` "means that the function throws an exception or terminates execution of the program".
- **Leftover:** the Handbook "Narrowing" page, section "The never type", says that when you remove all possibilities, TypeScript uses `never` "to represent a state which shouldn't exist".
- **Exhaustive check:** that page also says `never` is assignable to every type, but no type is assignable to `never`. So a function that takes `never` only accepts a leftover. Lesson 04, card 6 shows `assertNever` at work.
- **Impossible mix:** I ran `const a: string & number = "hi"` and tsc said `Type '"hi"' is not assignable to type 'never'.`
- At run time `never` does not exist. Only the `throw` is left.

</details>

## 6. The top and the bottom

Draw all types as a tree. `unknown` is at the top: every value fits in. `never` is at the bottom: no value fits. A **top type** is a type every value fits in. A **bottom type** is a type no value fits in.

```mermaid
graph TB
    U["unknown<br/>top: every value fits"] --> S["string"]
    U --> N["number"]
    U --> O["object"]
    S --> V["never<br/>bottom: no value fits"]
    N --> V
    O --> V
```

Notice: `any` is not in the tree. It ignores the rules, and goes both ways.

| Move | Allowed? |
|---|---|
| any value into `unknown` | yes |
| `unknown` into `string` | no, check first |
| `never` into `string` | yes, there is no value to be wrong |
| `string` into `never` | no |
| `any` into `string` | yes, this is the hole |

<details class="guess"><summary>🤔 Guess: why is <code>never</code> allowed to go into <code>string</code>? Press to check.</summary>

`never` has no values, so no wrong value can ever arrive. The code that holds a `never` cannot run. That is why `return x` works on a leftover `never`.

</details>

> **Remember:** `unknown` is the top: everything goes in, nothing comes out without a check. `never` is the bottom: nothing goes in, and it fits everywhere.

<details class="more"><summary>📖 More detail: what the Handbook says</summary>

The Handbook page "Type Compatibility" says: "`unknown` and `never` are like inverses of each other. Everything is assignable to `unknown`, `never` is assignable to everything. Nothing is assignable to `never`, `unknown` is not assignable to anything (except `any`)." That page does not use the words top and bottom. Many people do.

How the three behave when joined with `string` (my runs, tsc 7.0.2):

- `unknown & string` is `string`.
- `unknown | string` is `unknown`.
- `any | string` is `any`.
- `never | string` is `string`.

</details>

## 7. Five ways to quiet the compiler

When tsc complains, you have five tools. They are not equal. Only the third row actually checks the data.

| Tool | What the compiler does | What happens at run time |
|---|---|---|
| `x: any` | stops checking `x` | nothing is checked |
| `x as User` | believes you | nothing is checked |
| `x: unknown` plus a check | stops you until you check | the check runs |
| `// @ts-expect-error` | hides the error on the next line | nothing |
| `// @ts-ignore` | hides the error on the next line | nothing |

<details class="guess"><summary>🤔 Guess: a line has <code>// @ts-expect-error</code>, and later someone fixes the code so there is no error. What happens? Press to check.</summary>

tsc reports `error TS2578: Unused '@ts-expect-error' directive.` It tells you to remove the comment. A `// @ts-ignore` stays silent, so the comment can stay for years with no meaning.

</details>

> **Remember:** only `unknown` plus a real check proves anything. `as` and `any` are promises. Prefer `@ts-expect-error` to `@ts-ignore`, because it tells you when it is no longer needed.

<details class="more"><summary>📖 More detail: how to choose</summary>

The Handbook page for TypeScript 3.9 explains the difference: `@ts-ignore` "will do nothing if the following line is error-free". It leaves the choice to your team. It suggests `@ts-expect-error` when you write test code that should fail to compile, or expect a fix soon. It suggests `@ts-ignore` when you upgrade between versions and a line errors in one version only.

The lesson tests in this repo use `@ts-expect-error` for the same reason: a line that must fail to compile, and the test fails if it does not.

`as` is only allowed between types that overlap. I ran `"hello" as number` and tsc said `Conversion of type 'string' to type 'number' may be a mistake`. Then `"hello" as unknown as number` compiled with no error. That is a lie in two steps.

</details>

## 8. Mistake 1: reaching for `any` to silence an error

The problem: tsc shows an error, you are in a hurry, and you write `: any`.

```ts
function getName(user: any) {
  return user.name.toUpperCase();
}
getName({ title: "Ana" });
```

I ran it. tsc reported no error. Node crashed with `TypeError: Cannot read properties of undefined (reading 'toUpperCase')`.

<details class="guess"><summary>🤔 Guess: name two better ways to type <code>user</code>. Press to check.</summary>

1. Say what you need: `user: { name: string }`. Now `getName({ title: "Ana" })` is a compile error.
2. Take anything, and check: `user: unknown`, then `typeof user === "object" && user !== null && "name" in user` before you read it.

</details>

> **Remember:** when the compiler complains, read the error. Fix the type or check the value. `any` hides the problem and does not remove it.

<details class="more"><summary>📖 More detail: when any is fine</summary>

The Handbook says `any` is useful "when you don't want to write out a long type just to convince TypeScript that a particular line of code is okay". Two honest uses: moving an old JavaScript file to TypeScript one step at a time, and a quick test helper. In both, plan to remove it. The workbook says the same: do not write `any` to make an error go away.

</details>

## 9. Mistake 2: `as SomeType` on data from the network

The problem: `as User` looks like a check. It is not one.

```ts
type User = { name: string; age: number };
const user = JSON.parse('{"name":"Ana"}') as User;
console.log(user.age.toFixed(1));
```

I ran it. tsc reported no error. Node crashed with `TypeError: Cannot read properties of undefined (reading 'toFixed')`. The data has no `age`, and `as` never looked.

<details class="guess"><summary>🤔 Guess: what is the fix, in one sentence? Press to check.</summary>

Parse into `unknown`, check the fields with a guard or a schema, and only then use it as a `User`. The check runs at run time. The `as` does not. See [lesson 01](01-why-typescript-and-how-it-compiles.md) for why types vanish.

</details>

> **Remember:** `as User` on outside data is a lie, not a check. Check once where the data comes in, then trust the type.

<details class="more"><summary>📖 More detail: the safe version</summary>

```ts
function parseAge(text: string): string {
  const data: unknown = JSON.parse(text);
  if (
    typeof data === "object" && data !== null &&
    "age" in data && typeof data.age === "number"
  ) {
    return data.age.toFixed(0);
  }
  return "no age";
}
```

I ran it: `parseAge('{"name":"Ana"}')` gives `no age` and `parseAge('{"age":41.6}')` gives `42`. The workbook has the same idea with a reusable guard (level 2, tasks 7 and 8) and with `fetch` (level 4, task 16): see [the TypeScript coding workbook](typescript-coding-workbook.md).

</details>

## 10. Mistake 3: a function that always throws, typed as `void`

The problem: `void` means "no useful value comes back". It does not mean "never comes back". The compiler cannot use `void` to know the code stops.

| | `void` | `never` |
|---|---|---|
| Meaning | returns, with no useful value | never returns |
| Code after the call | continues | is not reached |
| Fits | a function that logs | a function that always throws |

```ts
function quit(msg: string): void {
  throw new Error(msg);
}
function f(x: string | undefined) {
  if (x === undefined) quit("no x");
  // error TS18048: 'x' is possibly 'undefined'.
  return x.length;
}
```

<details class="guess"><summary>🤔 Guess: what changes if you write <code>: never</code> on <code>quit</code>? Press to check.</summary>

The error goes away. I ran it with `: never` and tsc was quiet. After the call, the compiler knows `x` cannot be `undefined`, so it is a `string`.

</details>

> **Remember:** a function that always throws returns `never`, not `void`. Then the compiler knows the code after it is not reached.

<details class="more"><summary>📖 More detail: the type you get when you write nothing</summary>

I ran these with tsc 7.0.2:

- A function declaration that only throws gets the inferred type `void`. I ran `const q: never = z("x")` and tsc said `Type 'void' is not assignable to type 'never'.`
- An arrow function that only throws gets `never`.
- Even so, narrowing after a call needs a written `: never` on a declared function. An arrow function with no written type did not narrow `x`.

So write `: never` on purpose. Do not count on the guess.

</details>

## 11. Why it matters and what it costs

- **Without it:** `JSON.parse` and `res.json()` hand you `any`. A typo or a wrong shape passes the build and crashes in front of the user, far from the cause.
- **With it:** you type outside data as `unknown`, check once at the border, and the compiler follows. `never` makes a forgotten case a compile error.
- **The cost:** you write the checks. An `unknown` is more code than an `any`. Real data can still be wrong in a way your check did not look for.

## 12. Watch and play

I opened every link below on 2026-12-02 and each one loaded. I could not open YouTube from this session, so I did not put a video here that I could not check. When you want a video, search for the title "TypeScript unknown vs any" and check the channel and length yourself.

- **Step through it:** [any or unknown: one bad value](visuals/07-any-vs-unknown.html) - the same typo, two endings. Open both tabs.
- **Do:** [practice/07-any-unknown-and-never.ts](practice/07-any-unknown-and-never.ts) - seven small tasks, then run the tests.
- **Do:** [TypeScript coding workbook](typescript-coding-workbook.md) - level 2 (tasks 7 and 8, a guard and JSON at the border) and level 4 (task 16, fetch and check).
- **Play:** [Unknown and Never, TypeScript Playground example](https://www.typescriptlang.org/play/typescript/primitives/unknown-and-never.ts) - hover over `myAccount` to see `any`, then switch to `unknown`.
- **Read:** [More on Functions, TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/2/functions.html) - sections "unknown", "never" and "void".
- **Read:** [Everyday Types, TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) - sections "any", "noImplicitAny" and "Type Assertions".
- **Read:** [TypeScript 3.0 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html) - the section "New unknown top type", with what you may do with an `unknown`.

## 13. Practice

**A. Predict**

```ts
const a = JSON.parse("[1,2]");
const b: unknown = JSON.parse("[1,2]");
console.log(a.length);
console.log(b.length);
```

Which line does not compile? What does the compiler say?

<details><summary>Answer</summary>

The last line. I ran it: `error TS18046: 'b' is of type 'unknown'.` The line with `a.length` compiles and prints `2`, because `a` is an `any`. Same data, same value, but only the `unknown` makes you check.

</details>

**B. Fix the bug**

```ts
function parseAge(text: string) {
  const data = JSON.parse(text) as { age: number };
  return data.age.toFixed(0);
}
parseAge('{"name":"Ana"}');
```

tsc is happy and Node crashes. Change it so bad data gives `"no age"` and does not crash.

<details><summary>Answer</summary>

Parse into `unknown` and check the field with real code:

```ts
function parseAge(text: string): string {
  const data: unknown = JSON.parse(text);
  if (
    typeof data === "object" && data !== null &&
    "age" in data && typeof data.age === "number"
  ) {
    return data.age.toFixed(0);
  }
  return "no age";
}
```

Now `parseAge('{"name":"Ana"}')` is `"no age"`. The `as` was a promise. The checks are the proof.

</details>

**C. Write it yourself**

Open `practice/07-any-unknown-and-never.ts` and write the bodies of the seven functions so that the file compiles under strict mode and all 12 tests pass:

```bash
cd learn/typescript/practice
npm install
node --test 07-any-unknown-and-never.test.ts
```

Rules: no `any`, no `as`, no `!`. The test reads your file. The tests also run the real `tsc` on small snippets. Some snippets use `@ts-expect-error`, and they pass only when the compiler reports the error. So the tests prove that `parseJson` really gives back an `unknown`, and that `fail` really is a `never`.

<details><summary>One possible answer</summary>

```ts
export function parseJson(text: string): unknown {
  return JSON.parse(text);
}

export function describeValue(x: unknown): string {
  if (typeof x === "string") return "text: " + x;
  if (typeof x === "number") return "number: " + x;
  if (x === null) return "null";
  if (Array.isArray(x)) return "list of " + x.length;
  return "something else";
}

export function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  return "unknown error";
}

export function tryParse(text: string): ParseOutcome {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (e) {
    return { ok: false, message: errorMessage(e) };
  }
}

export function readName(x: unknown): string | undefined {
  if (typeof x === "object" && x !== null && "name" in x && typeof x.name === "string") {
    return x.name;
  }
  return undefined;
}

export function fail(message: string): never {
  throw new Error(message);
}

export function firstDefined(a: string | undefined, b: string | undefined): string {
  const value = a ?? b;
  if (value === undefined) fail("both are missing");
  return value;
}
```

Look at the pattern. `parseJson` writes `: unknown` on purpose, because `JSON.parse` would give an `any`. In `describeValue`, `x === null` comes before `Array.isArray`, and `typeof x === "object"` is never used alone, because `typeof null` is `"object"`. In `tryParse`, `catch (e)` has no type written: strict mode makes it `unknown`, and `errorMessage` opens it. In `firstDefined`, `a ?? b` keeps the empty text `""` as a real value, and after `fail(...)` the compiler knows `value` is a string.

</details>

## 14. Interview question

**Q:** Why is `unknown` safer than `any`? When would you use each?

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** data from outside, like an API response or the result of `JSON.parse`, has a shape I cannot know. If I type it as `any`, the compiler switches off for that value, and the `any` spreads to everything it touches. A typo or a missing field passes the build and crashes at run time.
2. **How it works:** both accept every value. The difference is what I may do next. On an `any` I may do everything. On an `unknown` I may do nothing until I narrow it with `typeof`, `instanceof`, a guard function or a schema check. So the compiler forces the check. In terms of types, `unknown` is the top type: everything goes in, and nothing comes out without a check. In strict mode, `catch (e)` is `unknown` for the same reason.
3. **Tradeoff:** `unknown` means more code, because I write the checks. A guard can be weaker than its type, and then it is just `as` with extra steps. `any` is fine for a short, planned step, such as moving old JavaScript, but it hides bugs. Neither one checks anything at run time by itself.
4. **My example:** an idea, to fill in with a real case: in an Express or GraphQL project, type the body of a request or a `fetch` result as `unknown`, check it once at the border, and type a `catch` around a Prisma or fetch call as `unknown` and check `e instanceof Error` before I read `e.message`. I will add the real project and what the code did before, only after I confirm them.

</details>

## 15. Explain it back

Close this file. Explain to a new junior why `unknown` is safer than `any`, in 4 parts (problem, how it works, tradeoff, my example). Draw the top and bottom picture. Then write your best version below and run `/explain-check typescript any unknown never` or ask the `explain-coach` agent to review it.

### My explanation

<write here>

### Coach feedback

<the explain-coach agent writes here>

## 16. Review questions (day 1, 3, 7, 21)

1. Why is `unknown` safer than `any`?
2. Name two places where you get an `any` without writing it, and one place where you get an `unknown`.
3. `x` is `string | number`. Both `typeof` checks return early. What is `x` after them?
4. Draw the top and bottom picture from card 6 from memory. Where do `unknown`, `never` and `any` sit?

<details><summary>Answers</summary>

1. Both take every value. With `any` the compiler allows everything, so a typo passes. With `unknown` it allows nothing until you check, so the check is forced.
2. `any`: the result of `JSON.parse` and of `res.json()`. `unknown`: the variable in `catch (e)` in strict mode.
3. `never`. Nothing is left after every member is handled.
4. `unknown` at the top: every value goes in. `never` at the bottom: no value goes in, and it fits into every type. `any` is outside the tree. It breaks the rules and goes both ways.

</details>

## 17. Go deeper (optional)

<details><summary>Checked on, flags, and what comes later</summary>

- **Checked on 2026-12-02** with tsc 7.0.2 (the native compiler) and Node 22.23.5. The Handbook pages used: "Everyday Types", "More on Functions", "Narrowing", "Type Compatibility", and the release notes for 3.0, 3.9 and 4.9.
- **Strict flags:** `noImplicitAny` and `useUnknownInCatchVariables` are two of the checks in the strict family. In my run of tsc 7.0.2, both were on with no flag at all. I did not look up why. In an older project, check `tsconfig.json`.
- **A catch with a written type:** `catch (e: unknown)` is allowed. It matters in a project where `useUnknownInCatchVariables` is off.
- **More narrowing for unknown:** `in` narrows to `object & Record<"name", unknown>` (TypeScript 4.9). A custom guard function with `x is User` is the next step: lesson 08 (type guards and assertion functions) is [here](08-type-guards-and-assertion-functions.md).
- **Generics and utility types:** a `Result` that holds any type, and `Exclude`, which uses `never` inside, come with lessons [05](05-generics.md) and [06](06-utility-types.md).
- **Level 2 of the workbook:** task 6 uses `assertNever`, and task 8 parses JSON through `unknown`.

</details>

## Connected lessons

- [Why TypeScript and how it compiles](01-why-typescript-and-how-it-compiles.md) - types vanish at run time, so `as` checks nothing and outside data needs a real check.
- [Union types and narrowing](04-union-types-and-narrowing.md) - `typeof`, `in` and `instanceof`, and `assertNever`. Those are the keys that open an `unknown`.
- [TypeScript coding workbook](typescript-coding-workbook.md) - level 2 (a guard and JSON at the border) and level 4 (fetch and check).
- [Type guards and assertion functions](08-type-guards-and-assertion-functions.md) - your own `x is User` check, the next step for `unknown`.
