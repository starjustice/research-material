# 05. Generics

> **Subject:** TypeScript · **Lesson:** 05 · **Made:** 2026-12-02 · **Status:** ready
>
> **You will be able to:** write a function or type with a blank (`T`) that each call fills in, say how the compiler fills it, limit it with a rule, and spot the four common mistakes.
>
> **Before this:** [Union types and narrowing](04-union-types-and-narrowing.md) · **Next:** [Utility types](06-utility-types.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 30 minutes for the cards.
>
> **New words (4):** *generic* (code with a blank for a type), *type parameter* (the blank, usually `T`), *type argument* (the type that fills the blank), *constraint* (a rule for what may fill the blank).

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- `any` lets every type in, but it forgets which type came in. The compiler stops checking.
- `T` is a blank. Each call fills it in, and the result keeps that type.
- Let the compiler infer `T`. Write the type argument only when your arguments cannot show it, like `useState<User | null>(null)`.
- `T extends Rule` limits what can fill the blank. `K extends keyof T` means `K` must be a real key of `T`.
- A generic type is a type with a blank. Write the type argument in `< >`, like `ApiResult<User>`. A default fills a blank you leave out.
- `any` in a type argument switches off the checks for everything that comes out. Use the real type, or `unknown` when you must check first.
- A `T` should show up at least twice, in two inputs or in an input and the output. A `T` used once links nothing.
- Ask for only what the body uses. A rule that is too tight turns away good callers. No rule at all fails inside the body.
<!-- quick-summary:end -->

## 1. The problem: one function, many copies

You want "the first item of a list". For a list of numbers you write one function. For a list of strings you write another. The code is the same, only the type differs.

The shortcut is `any`. One function takes any list. But `any` comes out the other side too.

```mermaid
graph TB
    N["first for numbers"] --> N2["copy 1 of the code"]
    S["first for strings"] --> S2["copy 2 of the code"]
    A["first with any"] --> A2["one copy but any comes out"]
    A2 --> A3["the compiler forgets the type"]
```

Notice: the `any` version is one copy, but the type is lost on the way out.

```ts
function firstNumber(a: number[]) { return a[0]; }
function firstString(a: string[]) { return a[0]; }
// one function for all, but any comes out
function firstAny(a: any[]): any { return a[0]; }

const n = firstAny([1, 2]);
n.toUpperCase();
// tsc: no error
// run: TypeError: n.toUpperCase is not a function
```

<details class="guess"><summary>🤔 Guess: <code>firstAny([1, 2]).toUpperCase()</code>. Does it compile? Press to check.</summary>

Yes, with no error. I ran it with tsc 7.0.2. Then Node crashed with `TypeError: n.toUpperCase is not a function`. A number has no `toUpperCase`, but `any` told the compiler to stop looking.

</details>

> **Remember:** `any` lets every type in, but it forgets which type came in. The compiler stops checking.

<details class="more"><summary>📖 More detail: what the Handbook says</summary>

The Handbook page "Generics" says about `any`: "we actually are losing the information about what that type was when the function returns." That is the whole problem of this card. The fix is the next card. `any` itself is in [lesson 02](02-basic-types-and-inference.md).

</details>

## 2. The idea: a blank that each call fills in

Think of a form: "A box of ____". The person who packs the box writes a word in the blank: "apples" or "shoes". The same form works for every box, and the label is always right.

A function with a blank is **generic**. The blank is a **type parameter**, and we write it `T`. The type that fills it is a **type argument**.

```mermaid
graph TB
    F["first of T list gives T or undefined"] -->|call 1 with numbers| A["T is number"]
    F -->|call 2 with strings| B["T is string"]
    A --> A2["result is number or undefined"]
    B --> B2["result is string or undefined"]
```

Notice: one function, but each call has its own `T`.

```ts
function first<T>(a: T[]): T | undefined {
  return a[0];
}
const a = first([1, 2]);     // number | undefined
const b = first(["x", "y"]); // string | undefined
```

<details class="guess"><summary>🤔 Guess: what does the compiler say about <code>first([1, 2])?.toUpperCase()</code>? Press to check.</summary>

It stops you, before the code runs (tsc 7.0.2):

```text
error TS2339: Property 'toUpperCase' does not exist on type 'number'.
```

The type went in as `number`, so it came out as `number`.

</details>

> **Remember:** `T` is a blank. Each call fills it in, and the result keeps that type.

<details class="more"><summary>📖 More detail: step by step, what the compiler does with first([1, 2])</summary>

| Step | What the compiler does | `T` | Result type |
|---|---|---|---|
| 1 | reads `first<T>(a: T[]): T \| undefined` | a blank | `T \| undefined` |
| 2 | sees the call `first([1, 2])`, the argument is `number[]` | a blank | not known yet |
| 3 | lines up `T[]` with `number[]` | `number` | not written down yet |
| 4 | puts `number` in place of `T` everywhere | `number` | `number \| undefined` |
| 5 | next call `first(["x", "y"])` starts with an empty blank | `string` | `string \| undefined` |
| 6 | tsc removes every type, the JavaScript is `function first(a) { return a[0]; }` | gone | gone |

Step 6 is the same idea as [lesson 01](01-why-typescript-and-how-it-compiles.md): `T` is a note for the compiler. It does not exist when the code runs.

**Step through it yourself:** [T filled in at each call](visuals/05-generics-fill-in-t.html). Press Next and watch `T` change.

</details>

## 3. Inference: you rarely write the type argument

You did not write `first<number>(...)` in the last card. The compiler read your argument and filled in `T`. This is **inference** (the compiler works out a type by itself, see [lesson 02](02-basic-types-and-inference.md)).

```mermaid
graph TB
    Q["Can the compiler see T in your arguments"] -->|yes| Y["write nothing"]
    Q -->|no| N["write the type argument"]
```

| You write | `T` is |
|---|---|
| `first([1, 2])` | `number` (best) |
| `first<number>([1, 2])` | `number` (same, extra noise) |
| `first<string \| number>([1, 2])` | `string \| number` (wider, you threw away what the compiler knew) |
| `useState(null)` | `null` (only null was seen) |
| `useState<User \| null>(null)` | `User \| null` (you said it) |

<details class="guess"><summary>🤔 Guess: <code>useState(null)</code>, then <code>setUser({ id: 1, name: "Ana" })</code>. Does it compile? Press to check.</summary>

No. The compiler only saw `null`, so the state type is `null`:

```text
error TS2345: Argument of type '{ id: number; name: string; }'
  is not assignable to parameter of type 'null'.
```

Write `useState<User | null>(null)`. The start value cannot show the whole type, so you say it.

</details>

> **Remember:** let the compiler infer `T`. Write the type argument only when your arguments cannot show it, like `useState<User | null>(null)`.

<details class="more"><summary>📖 More detail: what I checked</summary>

The `useState` rows were checked with a small `declare function useState<S>(initial: S): [S, (next: S) => void]`. The real React types have more options, but the same rule holds. The React docs page "Using TypeScript" says the same: React uses the start value to find the type, and you pass a type argument for a union such as `useState<Status>("idle")`. An explicit type argument can also hide mistakes, because it replaces what the compiler worked out. `first<number>(["a"])` is an error: `Type 'string' is not assignable to type 'number'`. That one is good. The wide one, `first<string | number>([1, 2])`, compiles and gives you `string | number | undefined`, which is worse.

</details>

## 4. A rule for T: constraints

Sometimes the body needs something from `T`. `longest` uses `a.length`. But `T` could be a number, and a number has no length.

A **constraint** is a rule for the blank. `T extends { length: number }` means "any type, as long as it has a `length` that is a number".

```mermaid
graph TB
    A["T with no rule"] -->|use length| B["error because T could be a number"]
    C["T with a length rule"] -->|use length| D["allowed"]
    C -->|call with 1 and 2| E["error at the call"]
```

Notice: the rule is checked in two places, inside the body and at every call.

```ts
function longest<T extends { length: number }>(
  a: T,
  b: T
): T {
  return a.length >= b.length ? a : b;
}
longest([1, 2], [3]); // number[]
longest(1, 2);        // error, a number has no length
```

A second rule links two blanks. `keyof T` means "the key names of `T`". `T[K]` means "the type of that property".

```ts
function getField<T, K extends keyof T>(
  obj: T,
  key: K
): T[K] {
  return obj[key];
}
// user is { id: number; name: string }
getField(user, "name"); // string
getField(user, "nmae"); // error
```

<details class="guess"><summary>🤔 Guess: what does the compiler say for <code>getField(user, "nmae")</code>? Press to check.</summary>

```text
error TS2345: Argument of type '"nmae"' is not assignable
  to parameter of type 'keyof User'.
```

The typo is caught before the code runs. And `getField(user, "id")` has the type `number`, not `string | number`.

</details>

> **Remember:** `T extends Rule` limits what can fill the blank. `K extends keyof T` means `K` must be a real key of `T`.

<details class="more"><summary>📖 More detail: the type stays its own type</summary>

`longest([1, 2], [3])` gives `number[]`, not `{ length: number }`. The rule only limits the blank. It does not replace what fills it. Without the rule, `a.length` gives `error TS2339: Property 'length' does not exist on type 'T'.` I ran both with tsc 7.0.2. For two strings, `longest("ab", "c")` gives the two exact words, `"ab" | "c"`, which is fine to use as a string. The Handbook shows the same two ideas in "Generic Constraints" (the `length` one) and "Using Type Parameters in Generic Constraints" (the `keyof` one). Workbook level 3 task 15 asks you to write `getProp` yourself.

</details>

## 5. Generic types: `ApiResult<T>` and a default

A type can have a blank too. An API call can succeed with data or fail with a message. That shape is the same for users, orders and pages. Only the data changes.

```mermaid
graph TB
    R["ApiResult of T"] --> U["ApiResult of User"]
    R --> O["ApiResult of Order"]
    R --> L["ApiResult of Page of User"]
```

```ts
type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

type Page<T, Cursor = string> = {
  items: T[];
  next: Cursor | null;
};
// Page<User> means Page<User, string>
// Page<User, number> sets Cursor yourself
```

For a type, there is no call to read, so you always write the type argument: `ApiResult<User>`. A blank with `= string` is a **default**: you may leave it out.

<details class="guess"><summary>🤔 Guess: what does <code>Page&lt;User&gt;</code> mean, and what happens with plain <code>Page</code>? Press to check.</summary>

`Page<User>` means `Page<User, string>`, so `next` is `string | null`. Plain `Page` is an error:

```text
error TS2707: Generic type 'Page' requires between 1 and 2 type arguments.
```

For `ApiResult` with no argument: `Generic type 'ApiResult' requires 1 type argument(s).`

</details>

> **Remember:** a generic type is a type with a blank. Write the type argument in `< >`, like `ApiResult<User>`. A default fills a blank you leave out.

<details class="more"><summary>📖 More detail: where you already see this, and the default rules</summary>

You already use generic types: `Array<T>` is `T[]`, `Promise<T>` is a value that comes later, and `useState<T>` is a hook with a blank. An idea for your own code, not a fact about a project: an API helper that returns `Promise<ApiResult<User>>`, so every caller must check `ok` before it reads `data` (the narrowing from [lesson 04](04-union-types-and-narrowing.md)). Libraries for GraphQL and Prisma give back typed data in the same way: a function takes a query and returns data whose type follows it. I did not check their exact types here.

The rules for defaults, from the TypeScript 2.3 release notes: a blank with a default is optional, a required blank may not come after an optional one, and the default must satisfy the constraint. If inference finds nothing, the default is used.

</details>

## 6. Mistake 1: `any` in the blank

The problem: `ApiResult<any>` looks typed, but the data inside is `any`. Every check is off again.

```mermaid
graph TB
    A["ApiResult of any"] -->|read a wrong field| B["no error"]
    C["ApiResult of User"] -->|read a wrong field| D["error"]
```

```ts
declare function load(): ApiResult<any>;
const r = load();
if (r.ok) {
  r.data.whatever.foo(); // no error
}
```

The fix: put the real type in the blank, `ApiResult<User>`. If you do not know the shape yet, use `unknown`. It means "something, but you must check before you use it".

<details class="guess"><summary>🤔 Guess: with <code>ApiResult&lt;unknown&gt;</code>, does <code>r.data.name</code> compile? Press to check.</summary>

No (tsc 7.0.2):

```text
error TS18046: 'r.data' is of type 'unknown'.
```

That is the point: the compiler makes you check first. `any` says "trust me", `unknown` says "prove it".

</details>

> **Remember:** `any` in a type argument switches off the checks for everything that comes out. Use the real type, or `unknown` when you must check first.

<details class="more"><summary>📖 More detail: the same trap, other places</summary>

`useState<any>(null)` and `Promise<any>` do the same thing. They compile, and a wrong property name fails only when a user hits it. Data from outside (an API, a file) is a good place for `unknown`, because the compiler cannot know its shape ([lesson 01](01-why-typescript-and-how-it-compiles.md)). `unknown` has its own lesson: [07](07-any-unknown-and-never.md).

</details>

## 7. Mistake 2: a `T` that is used only once

The problem: `T` is useful when it links two places, like the input and the output. A `T` that shows up once links nothing.

```mermaid
graph TB
    A["T in the input and the output"] --> B["links them so the type is kept"]
    C["T only in the output"] --> D["links nothing so it is only trust me"]
    E["T only in one input"] --> F["links nothing so unknown does the same"]
```

```ts
// T is only in the output
function parse<T>(json: string): T {
  return JSON.parse(json);
}
const u = parse<User>('{"id":1}');
u.name.toUpperCase();
// tsc: no error
// run: TypeError: Cannot read properties
//   of undefined (reading 'toUpperCase')
```

<details class="guess"><summary>🤔 Guess: why does tsc accept <code>parse&lt;User&gt;</code> when the JSON has no <code>name</code>? Press to check.</summary>

Nothing connects `T` to the JSON text. The compiler cannot check the text, so it believes you. It is the same as `as` in [lesson 04](04-union-types-and-narrowing.md): a promise with no check. I ran it: tsc was quiet, and Node crashed.

The fix: return `unknown` and check it with real code. Custom checks (type guards) are [lesson 08](08-type-guards-and-assertion-functions.md).

</details>

> **Remember:** a `T` should show up at least twice, in two inputs or in an input and the output. A `T` used once links nothing.

<details class="more"><summary>📖 More detail: how to test your own function</summary>

Ask: "If I replace `T` with `unknown`, does anything get worse?" For `function logValue<T>(x: T): void`, nothing does, so `T` is not needed. For `first<T>(a: T[]): T | undefined`, it does: the result would be `unknown`, so `T` is doing real work. A `T` only in the return type is also fine when the caller really decides the type and something else keeps it true, like the start value in `useState<User | null>(null)`.

</details>

## 8. Mistake 3: a rule that is too tight

The problem: the rule asks for more than the body uses. Then callers who could use the function are turned away.

| Signature | `longest("ab", "c")` | `longest([1, 2], [3])` |
|---|---|---|
| `T extends string` | works | error |
| `T extends { length: number }` | works | works |

The body only reads `.length`. An array has one too, so the rule `T extends string` is too tight.

```text
error TS2345: Argument of type 'number[]'
  is not assignable to parameter of type 'string'.
```

<details class="guess"><summary>🤔 Guess: how do you pick the right rule? Press to check.</summary>

Write the body first. List only what the body uses (`.length`). Write that as the rule. If the rule has more than the body needs, remove the extra. If the body fails to compile, the rule is too loose.

</details>

> **Remember:** ask for only what the body uses. A rule that is too tight turns away good callers. No rule at all fails inside the body.

<details class="more"><summary>📖 More detail: the fourth mistake is in card 3</summary>

The fourth common mistake, an explicit type argument you do not need, is in card 3: `first<number>([1, 2])` says what the compiler already knows, and `first<string | number>([1, 2])` makes the type wider on purpose or by accident. Leave `<...>` out unless the arguments cannot show the type.

</details>

## 9. Why it matters and what it costs

- **Without it:** you write one copy per type, or you use `any` and lose the type. A wrong call crashes later.
- **With it:** one function or type works for many types, and each call keeps its exact type. The compiler catches wrong calls early.
- **The cost:** `<T extends ...>` is harder to read than a plain type. A bad `T` gives long error messages. A generic that is not needed is only noise. Start without one, and add `T` when you see a copy or an `any`.

## 10. Watch and play

I opened every link below on 2026-12-02 and each one loaded. I found no video that I could open and check, so there is none here. All error messages were run with tsc 7.0.2 and Node 22.23.5.

- **Step through it:** [T filled in at each call](visuals/05-generics-fill-in-t.html) - inference, a rule for `T`, and why `any` loses the type.
- **Do:** [practice/05-generics.ts](practice/05-generics.ts) - write seven small generics, then run the tests.
- **Do:** [Workbook level 3](typescript-coding-workbook.md) - tasks 9 to 12 and 15: `first`, `mapValues`, `groupBy`, a `Stack` class, and `getProp`.
- **Play:** [TypeScript Playground](https://www.typescriptlang.org/play) - paste `first<T>` and hover over `a` and `b` to see `T` change.
- **Play:** [Playground example: Generic Functions](https://www.typescriptlang.org/play/javascript/functions-with-javascript/generic-functions.ts) - the official example with `extends` and a generic interface.
- **Read:** [Generics, TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/2/generics.html) - sections "Generic Constraints" and "Generic Parameter Defaults".
- **Read:** [Using TypeScript, React docs](https://react.dev/learn/typescript) - the `useState` part: when to pass `<Status>`.

## 11. Practice

**A. Predict**

```ts
function pair<A, B>(a: A, b: B): [A, B] {
  return [a, b];
}
const p = pair("x", 1);
p[0].toFixed(2);
```

What are `A` and `B`? Does the last line compile?

<details><summary>Answer</summary>

`A` is `string` and `B` is `number`, so `p` is `[string, number]`. The last line does not compile. I ran it: `error TS2551: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?` Here `A` and `B` are each used twice (once in an input, once in the output), so each does real work.

</details>

**B. Fix the bug**

```ts
function lastOf(items: any[]): any {
  return items[items.length - 1];
}
const n = lastOf([1, 2, 3]);
n.toUpperCase();
```

The last line crashes when it runs. Change the function so that tsc rejects the last line.

<details><summary>Answer</summary>

Use a type parameter in the input and the output:

```ts
function lastOf<T>(items: T[]): T | undefined {
  return items[items.length - 1];
}
```

Now `n` is `number | undefined`. I ran it: tsc reports `'n' is possibly 'undefined'` and `Property 'toUpperCase' does not exist on type 'number'`. Both are real bugs caught before the code runs.

</details>

**C. Write it yourself**

Open `practice/05-generics.ts`. Write the seven tasks (three functions with a rule or a key, an `ApiResult<T>` type with three helpers, and a type with a default). The file must compile under strict mode and all 14 tests must pass. Do not use `any`.

```bash
cd learn/typescript/practice
npm install
node --test 05-generics.test.ts
```

Some tests run the real `tsc` on small snippets, and use `@ts-expect-error` to prove that wrong calls are rejected. So the tests check your types, not only your values.

<details><summary>One possible answer</summary>

```ts
export function lastOf<T>(items: readonly T[]): T | undefined {
  return items[items.length - 1];
}

export function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

export function sortBy<T, K extends keyof T>(items: readonly T[], key: K): T[] {
  return [...items].sort((a, b) => {
    if (a[key] < b[key]) return -1;
    if (a[key] > b[key]) return 1;
    return 0;
  });
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export function ok<T>(data: T): ApiResult<T> {
  return { ok: true, data };
}

export function fail(error: string): ApiResult<never> {
  return { ok: false, error };
}

export function mapResult<T, U>(result: ApiResult<T>, fn: (data: T) => U): ApiResult<U> {
  if (result.ok) {
    return ok(fn(result.data));
  }
  return result;
}

export function unwrapOr<T>(result: ApiResult<T>, fallback: T): T {
  return result.ok ? result.data : fallback;
}

export type Page<T, Cursor = string> = { items: T[]; next: Cursor | null };
```

Look at the pattern: in every signature, `T` shows up in at least two places, so it links them. `fail` returns `ApiResult<never>`, so it fits into an `ApiResult` of any type. In `mapResult`, a failure has no data, so it is returned as it is and `fn` is never called. `sortBy` copies the array first with `[...items]`, because `sort` changes the array it is called on.

</details>

## 12. Interview question

**Q:** What are generics in TypeScript, and when do you use a constraint? Why not just use `any`?

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** I want one function or type for many types, like "the first item of a list" or an API response that holds a user or an order. Without generics I write one copy per type. With `any` I write one copy, but the type is lost, so a wrong call compiles and crashes later.
2. **How it works:** a generic has a type parameter, a blank like `T`. Each call fills it in, usually from the arguments (inference), and the result keeps that type. `first([1, 2])` gives `number | undefined`. A constraint, `T extends { length: number }`, limits what can fill the blank, so the body may use `.length`. `K extends keyof T` makes a key a real key of the object. At run time all of this is gone, because types are removed.
3. **Tradeoff:** generics are harder to read, and errors get long. A `T` used only once links nothing and is just noise. A `T` only in the return type, like `parse<T>(json): T`, is a promise the compiler cannot check, the same as `as`. A constraint that is too tight turns callers away, and one that is too loose fails in the body. I start without a generic and add one when I see a copy or an `any`.
4. **My example:** an idea, to fill in with a real case: an `ApiResult<T>` type for the responses of an API I use at work (DBO, Unloan, ZWS or Skyworx), so every caller must check `ok` before reading `data`. I will add the real project and the real field names only after I confirm them.

</details>

## 13. Explain it back

Close this file. Explain generics to a new junior, in 4 parts (problem, how, tradeoff, my example). Use the word "blank" and tell what happens at each call. Then write your best version below and run `/explain-check typescript generics` or ask the `explain-coach` agent to review it.

### My explanation

<write here>

### Coach feedback

<the explain-coach agent writes here>

## 14. Review questions (day 1, 3, 7, 21)

1. Why is `function first(a: any[]): any` a worse choice than `first<T>(a: T[]): T | undefined`?
2. In `first(["x", "y"])` you did not write a type. How does the compiler know `T`?
3. When must you write the type argument yourself? Give one example.
4. Draw the picture from card 2 from memory: one `first<T>` function, two calls, `T` filled in as `number` and as `string`, and the result type of each call.

<details><summary>Answers</summary>

1. `any` loses the type. The result is `any`, so `first([1, 2]).toUpperCase()` compiles and crashes. With `T`, the result is `number | undefined` and tsc stops that call.
2. It lines up `T[]` with the argument type `string[]`, so `T` is `string`. This is inference at the call.
3. When the arguments cannot show the type, like a start value of `null` or an empty list. For example `useState<User | null>(null)`. For a generic type like `ApiResult<User>` you always write it.
4. One box `first<T>`, with an arrow for call 1 (`T` is `number`, the result is `number | undefined`) and an arrow for call 2 (`T` is `string`, the result is `string | undefined`).

</details>

## 15. Go deeper (optional)

<details><summary>Checked on, other generic things, and what comes later</summary>

- **Checked on 2026-12-02** with tsc 7.0.2 (the native compiler) and Node 22.23.5, and against the Handbook page "Generics", the React docs page "Using TypeScript" and the TypeScript 2.3 release notes (generic parameter defaults).
- **Generic classes** (`class Stack<T>`) are workbook level 3 task 12. The Handbook notes that static members cannot use the class's type parameter.
- **A literal comes out as a literal.** `function id<T>(x: T): T` called with `"hi"` gives the type `"hi"`, not `string`. With a rule like `T extends { length: number }` and two strings, `T` is the two exact words, such as `"ab" | "c"`.
- **Utility types** like `Partial<T>` and `Pick<T, K>` are generic types written by the TypeScript team. They come in [lesson 06](06-utility-types.md).
- **`unknown`, `never`** and checks for outside data: lessons [07](07-any-unknown-and-never.md) and [08](08-type-guards-and-assertion-functions.md).
- **Mapped and conditional types** build new types from `T`: lesson 09 (planned).

</details>

## Connected lessons

- [Why TypeScript and how it compiles](01-why-typescript-and-how-it-compiles.md) - why `T` is gone at run time, and why data from outside still needs a check.
- [Basic types and inference](02-basic-types-and-inference.md) - `any`, and how the compiler works out a type by itself.
- [Union types and narrowing](04-union-types-and-narrowing.md) - the `ok: true` or `ok: false` shape that `ApiResult<T>` uses, and why `as` is not a check.
- [TypeScript coding workbook](typescript-coding-workbook.md) - level 3 has more generic tasks.
- [Utility types](06-utility-types.md) - generic types the compiler gives you, like `Partial<T>`.
