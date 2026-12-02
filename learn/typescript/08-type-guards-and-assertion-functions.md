# 08. Type guards and assertion functions

> **Subject:** TypeScript · **Lesson:** 08 · **Made:** 2026-12-02 · **Status:** ready
>
> **You will be able to:** write your own check that the compiler trusts (`v is User` and `asserts v is User`), check `unknown` JSON field by field, filter an array with a guard, and say why a wrong guard is a lie.
>
> **Before this:** [Any, unknown and never](07-any-unknown-and-never.md) and [Union types and narrowing](04-union-types-and-narrowing.md) · **Next:** Mapped and conditional types (planned)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 30 minutes for the cards.
>
> **New words (only 4):** **type guard** is a check that the compiler understands. **Type predicate** is the `v is User` part of a function. **Assertion function** is a check that throws an error or lets the code go on. **Schema library** is a package where you describe a shape once and get the check and the type (card 7).

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- A helper that returns `boolean` does not narrow. The compiler reads the return type, not the body.
- `v is User` as the return type makes `if (isUser(v))` narrow `v` to `User`. This is a type guard: your own check that the compiler understands.
- The compiler never checks the body of a guard. A guard that says true too easily is a lie, and the crash comes later.
- `typeof null` is `"object"`. Check `v !== null` right after it, then check every field.
- `asserts v is User` returns nothing and throws on a wrong value. After the call, the rest of the scope is narrowed.
- `items.filter(isDefined)` gives `T[]`. A truthiness filter does not narrow, and it also drops `0` and `""`.
- Use the built-in checks first. Write a guard when you repeat a check. For big data from outside, describe the shape once with a schema library.
- `as` does not check anything. Write a guard once, make it strict, and use it everywhere.
<!-- quick-summary:end -->

## 1. The problem: a helper that returns true or false does not narrow

In [lesson 04](04-union-types-and-narrowing.md) a check like `typeof x === "string"` made the type smaller. That works when the check is written in the same place. Move the check into a helper function, and the compiler stops following it.

```mermaid
graph TB
    A["v is unknown"] -->|check written right here| B["v is string in the if"]
    A -->|same check in a boolean helper| C["v is still unknown in the if"]
```

Notice: the compiler reads the **return type** of the helper. It does not read the body.

```ts
type User = { name: string; age: number };

function isUser(v: unknown): boolean {
  return (
    typeof v === "object" && v !== null &&
    "name" in v && typeof v.name === "string" &&
    "age" in v && typeof v.age === "number"
  );
}

function greet(v: unknown) {
  if (isUser(v)) {
    return v.name; // error
  }
}
```

<details class="guess"><summary>🤔 Guess: the body of <code>isUser</code> is perfect. Does <code>v.name</code> compile inside the if? Press to check.</summary>

No. tsc 7.0.2 says:

```text
error TS18046: 'v' is of type 'unknown'.
```

The return type is `boolean`. It says "true or false" and nothing about `v`.

</details>

> **Remember:** a helper that returns `boolean` does not narrow. The compiler reads the return type, not the body.

<details class="more"><summary>📖 More detail: unknown, and one new thing since TypeScript 5.5</summary>

- **`unknown`** means "a value of any kind, and you must check it before you use it". Data from a network, a file or `JSON.parse` should be `unknown` ([lesson 07](07-any-unknown-and-never.md)).
- Since TypeScript 5.5, a very small helper with no return type can be understood by the compiler, for example `(x: unknown) => typeof x === "string"`. A check with many fields, like `isUser` above without the `: boolean`, is still only `boolean`. Card 6 shows more of this.
- The fix for the helper is the next card.

</details>

## 2. The fix: a type predicate, `v is User`

Change only the return type. Write `v is User` where `boolean` was. The function still returns true or false at run time. The new words are a message to the compiler: "when this returns true, `v` is a `User`".

```mermaid
graph TB
    A["isUser v returns true"] --> B["v is User in the if"]
    C["isUser v returns false"] --> D["else branch stays unknown"]
```

Notice: only the return type changed. The body is the same.

```ts
// before
function isUser(v: unknown): boolean {
// after: the body stays the same
function isUser(v: unknown): v is User {
```

<details class="guess"><summary>🤔 Guess: <code>v</code> is <code>unknown</code> and the guard returned false. What type is <code>v</code> in the else branch? Press to check.</summary>

Still `unknown`. The compiler cannot take one type away from `unknown`. On a union like `Cat | Dog`, a false result from `isCat` leaves `Dog`.

</details>

> **Remember:** `v is User` as the return type makes `if (isUser(v))` narrow `v` to `User`. This is a type guard: your own check that the compiler understands.

<details class="more"><summary>📖 More detail: step by step, what the compiler believes</summary>

| Step | What happens | Type of `v` |
|---|---|---|
| 1 | You call `isUser(v)`. The compiler only reads the signature `v is User`. | `unknown` |
| 2 | Inside the guard: `typeof v === "object"` | `object \| null` |
| 3 | `v !== null` | `object` |
| 4 | `"name" in v` | `object & Record<"name", unknown>` |
| 5 | `typeof v.name === "string"` | `v.name` is `string` |
| 6 | `"age" in v` and `typeof v.age === "number"` | has `name` and `age`, both checked |
| 7 | The guard returns `true`. Back at the call: | `User` |
| 8 | The guard returns `false`. Back at the call: | `unknown` (nothing to remove) |

The types in steps 2 to 6 are what tsc 7.0.2 reports inside the guard. The Handbook says a predicate has the form `parameterName is Type`, and `parameterName` must be a parameter of that function.

**Step through it yourself:** [What a guard tells the compiler](visuals/08-guard-narrows.html). Press Next and watch the belief change. Use the tabs for a boolean helper, a predicate, an assertion function and a guard that lies.

</details>

## 3. Mistake: the compiler trusts you, so a wrong guard is a lie

The compiler does not check that the body of a guard matches the type. It believes the signature. If the guard says true for a wrong value, the mistake shows up later, at run time.

```mermaid
graph TB
    A["guard says true for a wrong value"] --> B["compiler believes User"]
    B --> C["crash later at run time"]
```

Notice: the compiler is happy in the first two boxes. The harm shows in the third.

| Wrong guard | Why it is wrong | What happens (tsc is quiet) |
|---|---|---|
| `return true` | says yes to everything | `show(42)` crashes: `Cannot read properties of undefined (reading 'toUpperCase')` |
| only `"name" in v` | passes `{ name: "Ana" }` with no age | `v.age.toFixed(1)` crashes: `Cannot read properties of undefined (reading 'toFixed')` |

<details class="guess"><summary>🤔 Guess: a guard <code>v is User</code> has the body <code>return true</code>. Does tsc report an error? Press to check.</summary>

No error at all. The TypeScript 5.5 release notes say: "Explicit type predicates ("is") are no safer than a type assertion ("as")."

**The fix:** make the guard as strict as the type. Check every field, and test the guard with `null`, `{}` and a half-built object.

</details>

> **Remember:** the compiler never checks the body of a guard. A guard that says true too easily is a lie, and the crash comes later.

<details class="more"><summary>📖 More detail: "if and only if"</summary>

The release notes say a predicate works both ways. If the function returns `true`, then `v` has the type. If it returns `false`, then `v` does **not** have the type. So a guard that returns `false` for a real `User` is also a lie. On a union, the else branch would lose the `User` member, and the compiler would drop a case you still need.

A guard is a promise that you write and the compiler believes. That is why the body must check **every** field the type has.

</details>

## 4. Check unknown JSON field by field

A REST response, a GraphQL result or a webhook body is not checked by TypeScript. The types vanish at run time ([lesson 01](01-why-typescript-and-how-it-compiles.md)). So you check the data once, where it comes in.

```mermaid
graph TB
    A["JSON.parse gives any"] --> B["put it in unknown"]
    B --> C["typeof is object"]
    C --> D["not null"]
    D --> E["name is a string"]
    E --> F["age is a number"]
    F --> G["now it is a User"]
```

Notice: each box is one check. A wrong answer anywhere means the guard returns false.

```ts
function parseUser(text: string): User | null {
  const data: unknown = JSON.parse(text);
  return isUser(data) ? data : null;
}
parseUser('{"name":"Ana","age":30}');
// { name: 'Ana', age: 30 }
parseUser('{"name":"Ana"}'); // null
parseUser("null");           // null
```

<details class="guess"><summary>🤔 Guess: <code>typeof null</code> is what? And what if you forget <code>v !== null</code>? Press to check.</summary>

`typeof null` is `"object"`, an old JavaScript quirk. If you write `"name" in v` right after `typeof v === "object"`, tsc catches it: `error TS18047: 'v' is possibly 'null'.`

But a guard like `function isObject(v: unknown): v is object { return typeof v === "object"; }` compiles with no error. Then `Object.keys(null)` crashes: `Cannot convert undefined or null to object`.

</details>

> **Remember:** `typeof null` is `"object"`. Check `v !== null` right after it, then check every field.

<details class="more"><summary>📖 More detail: invalid text and the order of the checks</summary>

- `JSON.parse` throws on text that is not JSON (`SyntaxError`). Wrap it in `try` and `catch` when the text comes from outside. The practice task does this.
- The order matters. First `typeof` and `null`, so that `in` is allowed. Then `"name" in v`, so that `v.name` can be read. Then `typeof v.name`, to check the real value.
- After `"name" in v` and `"age" in v`, tsc 7.0.2 shows `v` as `object & Record<"name", unknown> & Record<"age", unknown>`. The fields are known to exist, but their types are still `unknown`. That is why the `typeof` checks are needed.
- Extra fields are fine. A guard for `User` can return true for an object that also has `admin: true`.

</details>

## 5. Assertion functions: throw or continue

A guard gives you an `if`. An **assertion function** gives you a different shape: it returns nothing and **throws** when the value is wrong. If the call comes back, the rest of the code can trust the value.

```mermaid
graph TB
    A["assertIsUser v"] -->|check fails| B["throws and stops"]
    A -->|check passes| C["next line: v is User"]
```

Notice: there is no else branch. The code after the call only runs if the check passed.

```ts
function assertIsUser(v: unknown): asserts v is User {
  if (!isUser(v)) throw new Error("Not a user");
}
function handle(body: unknown) {
  assertIsUser(body);
  return body.name; // body is User here
}

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}
function f(n: number | undefined) {
  assert(n !== undefined, "n is missing");
  return n.toFixed(1); // n is number
}
```

Outputs: `handle({ name: "Ana", age: 1 })` gives `Ana`. `handle(42)` throws `Not a user`. `f(2)` gives `2.0`. `f(undefined)` throws `n is missing`.

<details class="guess"><summary>🤔 Guess: <code>assertIsUser(body)</code> is a line of its own with no if. What does the compiler believe about <code>body</code> on the next line? Press to check.</summary>

`User`, for the rest of the scope. If the check had failed, the function would have thrown, and the next line would never run. `asserts cond` works the same way: after the call, the compiler treats `cond` as true.

</details>

> **Remember:** `asserts v is User` returns nothing and throws on a wrong value. After the call, the rest of the scope is narrowed.

<details class="more"><summary>📖 More detail: guard or assertion function, and one rule</summary>

| Use | When |
|---|---|
| Guard (`v is User`) | a wrong value is normal and you choose what to do: skip it, show a message, try something else |
| Assertion function (`asserts v is User`) | a wrong value means the input is bad or there is a bug, so stop here (a request body, a setting that must exist) |

One rule: an assertion function must be a `function` declaration, or have an explicit type. A plain `const check = (v: unknown): asserts v is User => ...` gives `error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.`

Assertion functions came in TypeScript 3.7. The Handbook "Narrowing" page has one sentence on them and links to the 3.7 release notes.

</details>

## 6. Arrays: filter with a guard

`filter` can drop `null` and `undefined`, but only a **guard** tells the compiler the result has changed type. A plain yes or no function leaves the type as it was.

```mermaid
graph TB
    A["array of string or null or undefined"] -->|filter with a guard| B["array of string"]
    A -->|filter with a boolean function| C["same array type as before"]
```

Notice: the filter removes the same items in both. Only the guard changes the type.

```ts
function isDefined<T>(x: T | null | undefined): x is T {
  return x !== null && x !== undefined;
}
const items = ["a", undefined, "b", null];
const clean = items.filter(isDefined);
// clean is string[]
console.log(clean); // [ 'a', 'b' ]
```

<details class="guess"><summary>🤔 Guess: <code>nums</code> is <code>(number | undefined)[]</code>. Does <code>nums.filter(x => !!x)</code> give <code>number[]</code>? Press to check.</summary>

No. The type stays `(number | undefined)[]`. A `false` result could still mean the number `0`. This filter also removes the zeros, which is probably a bug. Use `x !== undefined`.

</details>

> **Remember:** `items.filter(isDefined)` gives `T[]`. A truthiness filter does not narrow, and it also drops `0` and `""`.

<details class="more"><summary>📖 More detail: TypeScript 5.5 infers some guards for you</summary>

Since 5.5, TypeScript can infer the predicate for a small arrow function. These results are from tsc 7.0.2, with `items` as above:

| Call | Type of the result |
|---|---|
| `items.filter(isDefined)` | `string[]` |
| `items.filter(x => x != null)` | `string[]` |
| `items.filter(x => x !== undefined)` | `(string \| null)[]` (only `undefined` was removed) |
| `items.filter(x => x)` | `(string \| null \| undefined)[]` (it returns the value, not a boolean) |

The release notes give four conditions for inference: no return type written, one `return` and no early return, the function does not change its parameter, and it returns a `boolean` expression tied to a check on the parameter. If you want to be sure, write the guard yourself. The generic `isDefined<T>` uses the idea from [lesson 05, Generics](05-generics.md): one function for every `T`.

</details>

## 7. Which tool, and when

You now have four tools. Most of the time the first one is enough.

| You have | Use | Example |
|---|---|---|
| a union that you can tell apart | a built-in check, no function | `typeof`, `instanceof`, `in`, `===`, truthiness, a `kind` field |
| the same check in many places | a type guard | `isUser(v)`, `isDefined(x)` |
| a wrong value that means stop | an assertion function | `assertIsUser(body)` |
| a big shape from outside | a **schema library** | describe the shape once, get the check and the type |

Notice: read the table from the top and stop at the first row that fits.

A schema library builds both the check and the TypeScript type from one description of the shape. Zod is a well-known one. This lesson only names it.

<details class="guess"><summary>🤔 Guess: a webhook body has 30 fields in nested objects. Write the guard by hand or use a schema library? Press to check.</summary>

A schema library is the better idea. A hand-written guard for 30 fields is long, and you must keep it equal to the type by hand. If the type changes and the guard does not, the guard becomes a lie (card 3). With a schema, the type comes from the check, so they cannot drift apart.

</details>

> **Remember:** use the built-in checks first. Write a guard when you repeat a check. For big data from outside, describe the shape once with a schema library.

<details class="more"><summary>📖 More detail: the cost of each tool</summary>

- **Built-in checks:** free, but they only work on a union you already have.
- **Guard:** reusable and easy to test, but you must keep it as strict as the type.
- **Assertion function:** short code after the call, but it throws, so a caller must expect the error.
- **Schema library:** one place for the shape, often with good error messages. The costs are a new package, a little run time work, and a new thing to learn. As far as I know, Zod gives `parse`, which throws on bad data, and `safeParse`, which returns a result you check. Read its current docs before you pick it.

</details>

## 8. Mistake: `as` instead of a guard

`as User` looks like a check. It is not. It tells the compiler "believe me" and runs nothing.

```mermaid
graph TB
    A["v as User"] --> B["no check runs"]
    B --> C["crash later at run time"]
```

Notice: the same picture as card 3. Here nothing even tries to check.

```ts
function asUser(v: unknown) {
  return (v as User).name.toUpperCase();
}
asUser("hi");
// Cannot read properties of undefined (reading 'toUpperCase')
```

<details class="guess"><summary>🤔 Guess: is <code>as User</code> safer than a guard with <code>return true</code>? Press to check.</summary>

No. Both only trust. The difference is where the trust lives. A guard is one named function that you can test, fix once and use everywhere. An `as` is a silent promise written again at every use.

**The fix:** write `isUser` with real checks, and use `if (!isUser(v)) throw ...` or `assertIsUser(v)`.

</details>

> **Remember:** `as` does not check anything. Write a guard once, make it strict, and use it everywhere.

<details class="more"><summary>📖 More detail: three ways to tell the compiler a type</summary>

| Tool | Runs at run time? | Safe if the body or the claim is wrong? |
|---|---|---|
| `v as User` | nothing | no |
| `v is User` guard | the body you wrote | only as safe as the body |
| `asserts v is User` | the body you wrote, and it throws | only as safe as the body |

The `is` and `asserts` words are erased like all types. What stays is your `if` and `throw`. This is the same point as in [lesson 04, card 8](04-union-types-and-narrowing.md): a check is code that runs, an `as` is a comment.

</details>

## 9. Why it matters and what it costs

- **Without it:** you use `as` or `any` on data from outside, and a wrong response crashes deep in the app, far from where it came in.
- **With it:** you check the data once at the border. After that, the compiler helps in every function.
- **The cost:** you write and test the guard, and you keep it as strict as the type. A wrong guard is worse than no guard, because it looks safe.

## 10. Watch and play

I opened every link below on 2026-12-02 and each one loaded. I found no video that I could open and check, so there is none here. All error messages and outputs in this lesson were run with tsc 7.0.2 and Node 22.23.5.

- **Step through it:** [What a guard tells the compiler](visuals/08-guard-narrows.html) - a boolean helper, a predicate, an assertion function and a guard that lies.
- **Do:** [practice/08-type-guards-and-assertion-functions.ts](practice/08-type-guards-and-assertion-functions.ts) - write six small functions, then run the tests.
- **Play:** [TypeScript Playground](https://www.typescriptlang.org/play) - paste `isUser`, and hover over `v` inside the if. Then change `v is User` to `boolean`.
- **Play:** [Assertion Functions example in the Playground](https://www.typescriptlang.org/play/3-7/types-and-code-flow/assertion-functions.ts) - the official runnable example for `asserts`.
- **Read:** [Narrowing, TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) - the section "Using type predicates", with the `filter` example.
- **Read:** [TypeScript 5.5 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html) - the section "Inferred Type Predicates", with the `!!score` bug.
- **Read:** [TypeScript 3.7 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html) - the section "Assertion Functions".

## 11. Practice

**A. Predict**

```ts
function isNum(x: unknown): boolean {
  return typeof x === "number";
}
function f(x: unknown) {
  if (isNum(x)) return x.toFixed(1);
}
```

Does it compile? What is the one change that fixes it?

<details><summary>Answer</summary>

No. tsc says `error TS18046: 'x' is of type 'unknown'.` The return type `boolean` tells the compiler nothing. Change it to `x is number`. (If you remove the return type completely, TypeScript 5.5 or newer infers the guard for this tiny function. Writing `x is number` is clearer.)

</details>

**B. Fix the bug**

```ts
function isPerson(v: unknown): v is { name: string } {
  return typeof v === "object" && "name" in v;
}
```

tsc reports an error, and the guard is also too weak. Fix both.

<details><summary>Answer</summary>

The error is `error TS18047: 'v' is possibly 'null'.` because `typeof null` is `"object"`. The guard is also weak: `{ name: 42 }` would pass. Fix both:

```ts
function isPerson(v: unknown): v is { name: string } {
  return (
    typeof v === "object" && v !== null &&
    "name" in v && typeof v.name === "string"
  );
}
```

</details>

**C. Write it yourself**

Open `practice/08-type-guards-and-assertion-functions.ts` and write the bodies of the six functions so that the file compiles under strict mode and all 13 tests pass:

```bash
cd learn/typescript/practice
npm install
node --test 08-type-guards-and-assertion-functions.test.ts
```

Some tests write a temporary file and ask the real compiler. They prove that `v.name` fails before the check and works after it, and that `filter(isDefined)` gives the right type.

<details><summary>One possible answer</summary>

```ts
export type User = { name: string; age: number };

export function isUser(v: unknown): v is User {
  return (
    typeof v === "object" &&
    v !== null &&
    "name" in v &&
    typeof v.name === "string" &&
    "age" in v &&
    typeof v.age === "number"
  );
}

export function assertIsUser(v: unknown): asserts v is User {
  if (!isUser(v)) throw new Error("Not a user");
}

export function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

export function isDefined<T>(x: T | null | undefined): x is T {
  return x !== null && x !== undefined;
}

export function namesOf(items: (User | null | undefined)[]): string[] {
  return items.filter(isDefined).map((u) => u.name);
}

export function parseUser(text: string): User | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  return isUser(data) ? data : null;
}
```

Look at the pattern: `isUser` checks `null` first, then every field. `assertIsUser` reuses `isUser`, so the check lives in one place. `isDefined` keeps `0`, `""` and `false`, because only `null` and `undefined` are missing.

</details>

## 12. Interview question

**Q:** What is a type guard in TypeScript? How is `v is User` different from `asserts v is User` and from `v as User`? How would you type an API response safely?

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** data from outside, like a REST response or a webhook body, is not checked by TypeScript, because types vanish at run time. If I use `as` or `any`, a wrong shape crashes later. A helper that returns `boolean` does not help, because the compiler does not narrow with it.
2. **How it works:** I take the data as `unknown`. A type guard is a function with a type predicate, `v is User`. Its body does real checks: object, not null, every field with `typeof`. When it returns true, the compiler treats `v` as `User` in that branch. An assertion function, `asserts v is User`, returns nothing and throws if the data is wrong, so the rest of the scope is narrowed. `as` runs no check at all.
3. **Tradeoff:** the compiler trusts the predicate and never checks the body, so a guard that checks only some fields is a lie that crashes later. A hand-written guard also has to be kept equal to the type. For big shapes I would use a schema library, so the check and the type come from one place. TypeScript 5.5 infers simple guards, for example for `filter`, but I write explicit ones when the check matters.
4. **My example:** an idea, to fill in with a real case: a GraphQL or REST response, or a webhook body, in DBO, Unloan or ZWS, typed as `unknown` and checked once at the border with one guard or one schema. I will add the real project, the real fields and what the old code did, only after I confirm them.

</details>

## 13. Explain it back

Close this file. Explain to a new junior why a helper that returns `boolean` does not narrow, what `v is User` changes, and why a wrong guard is a lie. Use 4 parts (problem, how, tradeoff, my example). Then write your best version below and run `/explain-check typescript type guards` or ask the `explain-coach` agent to review it.

### My explanation

<write here>

### Coach feedback

<the explain-coach agent writes here>

## 14. Review questions (day 1, 3, 7, 21)

1. Why does `if (isUser(v))` not narrow `v` when `isUser` returns `boolean`?
2. What does the compiler check about the body of a function that returns `v is User`?
3. `nums` is `(number | undefined)[]`. Why is `nums.filter(x => !!x)` not `number[]`, and what do you write instead?
4. Draw the picture from card 5 from memory: `assertIsUser(v)` with the two outcomes, and what the compiler believes on the next line.

<details><summary>Answers</summary>

1. The compiler reads the return type, and `boolean` says nothing about `v`. Change it to `v is User`.
2. Nothing. It trusts the predicate. A body that says true for a wrong value is a lie, and the crash comes later at run time.
3. A false result could still be the number `0`, so the compiler cannot narrow, and it also drops the zeros. Write `nums.filter(x => x !== undefined)` or `nums.filter(isDefined)`.
4. `assertIsUser(v)` either throws (the program stops) or returns. If it returns, the compiler believes `v` is `User` for the rest of the scope.

</details>

## 15. Go deeper (optional)

<details><summary>Checked on, version facts, and what comes later</summary>

- **Checked on 2026-12-02** with tsc 7.0.2 (the native compiler) and Node 22.23.5, and against the Handbook "Narrowing" page and the TypeScript 3.7 and 5.5 release notes.
- **Version facts:** assertion functions were added in TypeScript 3.7. Inferred type predicates were added in TypeScript 5.5. Before 5.5, `items.filter(x => x !== undefined)` kept `undefined` in the type, and you needed a guard like `isDefined`.
- **The four conditions for an inferred predicate** (5.5 release notes): no return type or predicate written, a single `return` and no implicit returns, the function does not change its parameter, and it returns a `boolean` expression tied to a check on the parameter. `x => !!x` can be inferred for object types, where there is no `0` problem, but `x => x` never is.
- **The release notes say:** "TypeScript will not check whether it would infer the same type predicate." So if you write the predicate yourself, the compiler does not compare it with the body.
- **`this is Type`:** a method can also return `this is Type`. It is rare, so it is not in this lesson.
- **A guard for a `kind` union:** if the union has a `kind` field, a `switch` on `kind` ([lesson 04](04-union-types-and-narrowing.md)) is simpler than a guard.
- **Practice at the next level:** the guard and JSON tasks are also in [Level 2 of the workbook](typescript-coding-workbook.md) (tasks 7 and 8, `isPerson` and `parsePerson`).

</details>

## Connected lessons

- [Union types and narrowing](04-union-types-and-narrowing.md) - the built-in checks, and why `as` is not a check.
- [Generics](05-generics.md) - why `isDefined<T>` works for every type.
- [Any, unknown and never](07-any-unknown-and-never.md) - why outside data should start as `unknown`.
- [TypeScript coding workbook, level 2](typescript-coding-workbook.md) - more practice with `isPerson` and `parsePerson`.
- [Why TypeScript and how it compiles](01-why-typescript-and-how-it-compiles.md) - why types vanish and data from outside still needs a check.
