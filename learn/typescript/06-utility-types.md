# 06. Utility types

> **Subject:** TypeScript · **Lesson:** 06 · **Made:** 2026-12-02 · **Status:** ready
>
> **You will be able to:** build the create, update and list shapes of one type with `Partial`, `Pick`, `Omit` and `Record`, read a function's types with `ReturnType`, `Parameters` and `Awaited`, and avoid the four classic mistakes.
>
> **Before this:** [Generics](05-generics.md) (it explains the `<...>` brackets used here) · **Also useful:** [Type vs interface](03-type-vs-interface.md) and [Union types and narrowing](04-union-types-and-narrowing.md) · **Next:** Mapped and conditional types (lesson 09, planned)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 25 minutes for the cards.

**Words you will hear (4):** **utility type** (a ready-made tool that turns one type into another type) · **keyof** (the list of a type's field names) · **mapped type** (a type made by looping over field names) · **shallow** (only the top level, not the objects inside).

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- Do not retype a type. A utility type builds the new type from the old one, so it follows when the old one changes.
- `Partial` makes every field optional, `Required` makes every field required, `Readonly` stops changes. All three work only on the top level fields, and only in the compiler.
- `Pick` keeps the fields you list. `Omit` drops them. A typo in `Pick` is an error, but a typo in `Omit` is silent.
- `Record<Keys, T>` builds an object type from a list of keys. With `Record<string, T>`, a missing key is still typed `T`, not `T | undefined`.
- `ReturnType` and `Parameters` read a function's types. An async function returns a Promise, so wrap `ReturnType` in `Awaited`.
- `Partial<T>` is one line of code: `{ [K in keyof T]?: T[K] }`. A utility type is a short name for a loop over the keys.
- `Omit` on a union only sees the keys that every member shares. Use `T extends unknown ? Omit<T, K> : never` to work on each member.
- `Partial` hides required data: `{}` is a valid value. Use `Partial` for updates and the full type for creating.
<!-- quick-summary:end -->

## 1. The problem: four copies of one type

A teacher has one class list. For the trip form she retypes it without the grades. For the report she retypes it with only names. Next week a new pupil column appears, and every retyped list is now out of date.

Types do the same. One `User` type, then a hand copy for create, update and list. Add a field once, and you must find every copy.

```mermaid
graph TB
    A["User gets a new field phone"] --> B["NewUser copy has no phone"]
    A --> C["UserPatch copy has no phone"]
    A --> D["UserRow copy has no phone"]
```

A **utility type** builds the copy from `User` for you, so it follows.

```mermaid
graph TB
    U["User: id name email"] -->|Omit id| N["NewUser"]
    U -->|Partial of Omit id| P["UserPatch"]
    U -->|Pick id and name| R["UserRow"]
```

Notice: there is one source of truth. The three new types are never typed by hand.

<details class="guess"><summary>🤔 Guess: you add <code>phone: string</code> to <code>User</code>. Which of the three hand copies get <code>phone</code>? Press to check.</summary>

None of them. Each copy has its own list of fields, and the compiler does not complain about the copy. With `type NewUser = Omit<User, "id">` it is different. I ran it with tsc 7.0.2: after `phone` was added, `const c: NewUser = { name: "a", email: "b" }` gave `error TS2741: Property 'phone' is missing`. The compiler found the place for me.

</details>

> **Remember:** do not retype a type. A utility type builds the new type from the old one, so it follows when the old one changes.

<details class="more"><summary>📖 More detail: where this shows up in your stack</summary>

These are ideas, not facts about a project.

- **Prisma:** a create input needs the required fields. An update input makes them optional. This is the same shape as `Omit<User, "id">` and `Partial<Omit<User, "id">>`.
- **React:** a card component may need only `Pick<User, "name" | "email">` as its props, not the whole user.
- **API:** a list endpoint may return `Pick<User, "id" | "name">`, and the detail endpoint the full `User`.
- All utility types live only in the compiler. They vanish at run time, as in [lesson 01](01-why-typescript-and-how-it-compiles.md).

</details>

## 2. Make fields optional, required or readonly

Three tools change **how** every field behaves. The fields stay, and so do their types.

Start from `{ id: number; name: string; email?: string }`:

| Tool | id | name | email |
|---|---|---|---|
| `Partial<User>` | `id?` | `name?` | `email?` |
| `Required<User>` | `id` | `name` | `email` (now needed) |
| `Readonly<User>` | `readonly id` | `readonly name` | `readonly email?` |

```ts
type Patch = Partial<User>;   // all optional
type Full = Required<User>;   // all needed
type Frozen = Readonly<User>; // no changes
```

Notice: `Required` is the only one that makes a field harder to leave out.

<details class="guess"><summary>🤔 Guess: <code>Readonly&lt;{ tags: string[] }&gt;</code>. Can you write <code>u.tags.push("x")</code>? Press to check.</summary>

Yes, no error. `Readonly` only stops `u.tags = []`. It does not look inside the array. This is **shallow**. I ran it with tsc 7.0.2: `u.name = "z"` gave `error TS2540: Cannot assign to 'name' because it is a read-only property`, but `u.tags.push("x")` gave nothing. Also, only the compiler stops you. At run time the assignment would work.

</details>

> **Remember:** `Partial` makes every field optional, `Required` makes every field required, `Readonly` stops changes. All three work only on the top level fields, and only in the compiler.

<details class="more"><summary>📖 More detail: real messages and when to use each</summary>

- `Required<{ a?: number; b?: string }>` and the value `{ a: 1 }` gave `error TS2741: Property 'b' is missing`.
- **Partial:** an edit form that sends only the changed fields.
- **Required:** after you filled in all defaults, so the rest of the code can trust every field.
- **Readonly:** function arguments and settings that should not change.
- `Partial` is also shallow: `Partial<{ a: { b: number } }>` still needs `b` inside `a`. I ran `{ a: {} }` and got `Property 'b' is missing`.

</details>

## 3. Keep or drop fields: Pick and Omit

`Pick` is a shopping list: only these fields. `Omit` is a crossing-out pen: everything except these.

```mermaid
graph TB
    U["User: id name email passwordHash"] -->|Pick id and name| A["UserRow: id name"]
    U -->|Omit passwordHash| B["PublicUser: id name email"]
```

```ts
type User = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
};
type UserRow = Pick<User, "id" | "name">;
type PublicUser = Omit<User, "passwordHash">;
```

Notice: when you add `phone` to `User`, `PublicUser` gets it. `UserRow` does not, because you listed the fields to keep.

<details class="guess"><summary>🤔 Guess: what happens with a typo, <code>Omit&lt;User, "passwordHsh"&gt;</code>? And with <code>Pick&lt;User, "nmae"&gt;</code>? Press to check.</summary>

`Omit` says nothing and removes nothing: `passwordHash` stays in the type, so it can leak. `Pick` is loud: `error TS2344: Type '"nmae"' does not satisfy the constraint 'keyof User'`. I ran both with tsc 7.0.2. A test or a careful look is your only guard for `Omit`.

</details>

> **Remember:** `Pick` keeps the fields you list. `Omit` drops them. A typo in `Pick` is an error, but a typo in `Omit` is silent.

<details class="more"><summary>📖 More detail: why Omit is quiet, and the update shape</summary>

In the compiler's own library file (`lib.es5.d.ts`) `Pick<T, K extends keyof T>` limits `K` to real keys. `Omit<T, K extends keyof any>` accepts any key name. The TypeScript team chose this on purpose, see the [issue about Omit](https://github.com/microsoft/TypeScript/issues/31501), where they say all definitions of `Omit` have tradeoffs.

The update shape joins two tools: `type UserPatch = Partial<Omit<User, "id">>`. The inside runs first. `{}` and `{ email: "x" }` are valid. `{ id: 2 }` gives `error TS2353: Object literal may only specify known properties, and 'id' does not exist in type 'Partial<Omit<User, "id">>'`.

**Step through it:** [One type, many shapes](visuals/06-utility-types-reshape.html). Press Next and watch the fields of the new type change.

</details>

## 4. Build a map: Record

A `Record` is a table with a fixed list of rows and one kind of value in every row.

```mermaid
graph TB
    K["Role: admin or editor or viewer"] --> R["Record of Role to boolean"]
    R --> A["admin: boolean"]
    R --> B["editor: boolean"]
    R --> C["viewer: boolean"]
```

```ts
type Role = "admin" | "editor" | "viewer";
const canDelete: Record<Role, boolean> = {
  admin: true,
  editor: false,
  viewer: false,
};
```

Notice: if you forget a role, the compiler says `Property 'viewer' is missing in type ... but required in type 'Record<Role, boolean>'`. That is the good use of `Record`.

<details class="guess"><summary>🤔 Mistake: <code>scores</code> is <code>Record&lt;string, number&gt;</code>. What is the type of <code>scores["bob"]</code> when there is no bob? Press to check.</summary>

`number`, not `number | undefined`. The compiler trusts you. I ran it:

```ts
const scores: Record<string, number> = { ana: 3 };
const s = scores["bob"];
console.log(s.toFixed(1));
// TypeError: Cannot read properties of
// undefined (reading 'toFixed')
```

tsc found no error. The fix: turn on the flag `noUncheckedIndexedAccess` (then the type is `number | undefined`), or write `Record<string, number | undefined>` yourself.

</details>

> **Remember:** `Record<Keys, T>` builds an object type from a list of keys. With `Record<string, T>`, a missing key is still typed `T`, not `T | undefined`.

<details class="more"><summary>📖 More detail: two kinds of Record</summary>

- **A short list of known keys** (`Record<Role, boolean>`): safe. The compiler forces every key.
- **Any text key** (`Record<string, number>`): a dictionary. Any key may be missing, so be careful with the result.
- With `noUncheckedIndexedAccess` on, `const t: number = s` gave `error TS2322: Type 'number | undefined' is not assignable to type 'number'`. The exercise file in this lesson also compiles with that flag.
- `Map<string, number>` is a real alternative. Its `get` already returns `number | undefined`.

</details>

## 5. Read a function's types: ReturnType, Parameters, Awaited

Sometimes the type you need already exists, inside a function. Do not retype it. Ask the function.

```mermaid
graph TB
    F["async function loadUser id"] -->|Parameters| P["list of arguments"]
    F -->|ReturnType| R["Promise of the user"]
    R -->|Awaited| U["the user"]
```

```ts
async function loadUser(id: number) {
  return { id, name: "Ana" };
}
type R = ReturnType<typeof loadUser>;
type U = Awaited<R>;
type P = Parameters<typeof loadUser>;
```

Notice: `typeof loadUser` is the type of the function. Without `typeof` you name a value, not a type.

<details class="guess"><summary>🤔 Mistake: what is <code>ReturnType&lt;typeof loadUser&gt;</code> for the async function above? Press to check.</summary>

`Promise<{ id: number; name: string }>`, not the user. An `async` function always returns a Promise. I ran it with tsc 7.0.2: assigning `{ id: 1, name: "x" }` to it gave `error TS2353: ... 'id' does not exist in type 'Promise<{ id: number; name: string; }>'`. Write `Awaited<ReturnType<typeof loadUser>>` to get `{ id: number; name: string }`. `Parameters<typeof loadUser>` is `[id: number]`, a list with a fixed length (a tuple, [lesson 02](02-basic-types-and-inference.md)). Writing `[1, 2]` for it gave `Source has 2 element(s) but target allows only 1.`

</details>

> **Remember:** `ReturnType` and `Parameters` read a function's types. An async function returns a Promise, so wrap `ReturnType` in `Awaited`.

<details class="more"><summary>📖 More detail: three small helpers for unions</summary>

These work on unions (see [lesson 04](04-union-types-and-narrowing.md)). I checked each with tsc 7.0.2.

| Tool | Example | Result |
|---|---|---|
| `NonNullable<T>` | `NonNullable<string \| null \| undefined>` | `string` |
| `Exclude<T, U>` | `Exclude<"a" \| "b" \| "c", "a">` | `"b" \| "c"` |
| `Extract<T, U>` | `Extract<"a" \| "b" \| "c", "a" \| "z">` | `"a"` |

`Exclude` throws members out. `Extract` keeps the members that match. `NonNullable` is the common case of `Exclude` for `null` and `undefined`.

**Where you use it:** the type of an API result without writing it twice: `type UserResult = Awaited<ReturnType<typeof fetchUser>>` (an idea for any fetch helper).

</details>

## 6. A peek inside: Partial is one line

`Partial` has no magic. It is a short name for a loop over the field names. This kind of type is called a **mapped type**.

```mermaid
graph TB
    A["keyof User gives id or name or email"] --> B["for each key K"]
    B --> C["make K optional with the same type User of K"]
```

```ts
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};
```

Notice: `keyof T` is the list of field names. `[K in ...]` loops over it. The `?` makes each field optional. `T[K]` keeps its type.

<details class="guess"><summary>🤔 Guess: <code>Required</code> is almost the same line. What do you think replaces the <code>?</code>? Press to check.</summary>

`-?`, which means "remove the optional mark". `Readonly` puts the word `readonly` in front of `[K in keyof T]`. I read these lines in the compiler's own library file (`lib.es5.d.ts`, tsc 7.0.2): `Partial` is `{ [P in keyof T]?: T[P] }`, `Required` is `{ [P in keyof T]-?: T[P] }`, `Readonly` is `{ readonly [P in keyof T]: T[P] }`.

</details>

> **Remember:** `Partial<T>` is one line of code: `{ [K in keyof T]?: T[K] }`. A utility type is a short name for a loop over the keys.

<details class="more"><summary>📖 More detail: step by step, how Partial of User is built</summary>

I checked that `MyPartial<User>` and `Partial<User>` accept each other's values (tsc 7.0.2).

| Step | What the compiler does | Result so far |
|---|---|---|
| 1 | Reads `keyof User` | `"id" \| "name" \| "email"` |
| 2 | Takes the first key, `id` | makes `id?: User["id"]`, so `id?: number` |
| 3 | Takes `name` | makes `name?: string` |
| 4 | Takes `email` | makes `email?: string` |
| 5 | Joins the fields into one object type | `{ id?: number; name?: string; email?: string }` |

`Pick` is the same loop over only the keys you list. `Omit<T, K>` is `Pick<T, Exclude<keyof T, K>>`: first throw the unwanted keys out of the list, then pick the rest.

**Step through it:** [One type, many shapes](visuals/06-utility-types-reshape.html). The full story of mapped types and `-?` is in lesson 09 (planned).

</details>

## 7. Mistake 1: Omit on a union

The problem: you have a union (lesson 04) and want it without the `kind` field.

```mermaid
graph TB
    S["Shape: Circle or Square"] -->|keyof| K["only kind is shared"]
    K -->|Omit kind| E["no fields left"]
```

```ts
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number };
type Bad = Omit<Shape, "kind">;
declare const b: Bad;
b.radius;
// error TS2339: Property 'radius' does
// not exist on type 'Bad'
```

<details class="guess"><summary>🤔 Guess: how do you drop <code>kind</code> from each member and keep <code>radius</code> and <code>side</code>? Press to check.</summary>

Run `Omit` on each member, one by one:

```ts
type DropKind<T> =
  T extends unknown ? Omit<T, "kind"> : never;
type Good = DropKind<Shape>;
// Omit<Circle, "kind"> | Omit<Square, "kind">
```

I ran this with tsc 7.0.2. `{ radius: 1 }` and `{ side: 2 }` both compile, and `{ radius: 1, kind: "circle" }` is an error.

</details>

> **Remember:** `Omit` on a union only sees the keys that every member shares. Use `T extends unknown ? Omit<T, K> : never` to work on each member.

<details class="more"><summary>📖 More detail: why it happens</summary>

`keyof` on a union gives only the keys that **all** members have. Here that is just `"kind"`. `Omit` removes `"kind"` from that list, so nothing is left. I ran `const k: keyof Shape = "radius"` and got `Type '"radius"' is not assignable to type '"kind"'`.

The fix uses a **conditional type**: `T extends unknown ? ... : never`. When `T` is a union, it runs once for each member. That story is in lesson 09 (planned). For now, copy the pattern. `Pick` on a union is stricter: `Pick<Shape, "radius">` is `error TS2344: Type '"radius"' does not satisfy the constraint '"kind"'`. The TypeScript team marked this as working as intended, see [issue 31501](https://github.com/microsoft/TypeScript/issues/31501).

</details>

## 8. Mistake 2: Partial hides required data

The problem: someone makes a create function accept `Partial` so the form is "easier". Now an empty object is a valid new user.

| Function takes | `createUser({})` | Missing name and email |
|---|---|---|
| `NewUser` (`Omit<User, "id">`) | error | caught by the compiler |
| `Partial<NewUser>` | compiles | saved with no data |

```ts
const rows: unknown[] = [];
function createUser(input: Partial<NewUser>) {
  rows.push(input);
}
createUser({});
console.log(rows);
// [ {} ]
```

<details class="guess"><summary>🤔 Guess: how do you fix it? Press to check.</summary>

Take the full type for creating, and use `Partial` only for updating:

```ts
function createUser(input: NewUser) {
  rows.push(input);
}
createUser({});
// error TS2739: Type '{}' is missing the
// following properties from type
// 'NewUser': name, email
```

I ran both with tsc 7.0.2 and Node 22.23.5.

</details>

> **Remember:** `Partial` hides required data: `{}` is a valid value. Use `Partial` for updates and the full type for creating.

<details class="more"><summary>📖 More detail: how to spot it in a code review</summary>

- Ask: "Is `{}` a valid value here?" If the answer should be no, `Partial` is wrong.
- A form with all fields optional is a **UI** choice. Check the data at the edge anyway ([lesson 01](01-why-typescript-and-how-it-compiles.md)): types vanish at run time, so a real payload still needs a check.
- Rule: create uses the full type, update uses `Partial`, list uses `Pick`.

</details>

## 9. Why it matters and what it costs

- **Without it:** you retype the type for every shape. A new field is missing in some copies, and the compiler is quiet.
- **With it:** one `User` type, and the others follow it. The compiler shows you every place a new field breaks.
- **The cost:** the names are short but the error messages show nested types like `Partial<Omit<User, "id">>`. `Omit` hides typos. `Omit` on a union and `Partial` on a create payload are both silent traps.

## 10. Watch and play

I opened every link below on 2026-12-02 and each one loaded. I found no video that I could open and check from here, so there is none in this list. All error messages in this lesson were run with tsc 7.0.2 and Node 22.23.5.

- **Step through it:** [One type, many shapes](visuals/06-utility-types-reshape.html) - Pick, Omit and Partial change the fields of one `User`, and the typo traps.
- **Do:** [practice/06-utility-types.ts](practice/06-utility-types.ts) - write 13 small tasks, then run the tests.
- **Play:** [Built-in Utility Types, TypeScript Playground example](https://www.typescriptlang.org/play/typescript/type-primitives/built-in-utility-types.ts) - run the examples and hover over each type.
- **Play:** [TypeScript Playground](https://www.typescriptlang.org/play) - paste the `User` code from the cards and hover over the new types.
- **Read:** [Utility Types, TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/utility-types.html) - one short example for each tool.
- **Read:** [Mapped Types, TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html) - the `-?` and `readonly` modifiers from card 6.
- **Read:** [Omit in 3.5 breaking Discriminated Unions](https://github.com/microsoft/TypeScript/issues/31501) - why `Omit` on a union behaves like card 7.

## 11. Practice

**A. Predict**

```ts
type User = { id: number; name: string; email: string };
type A = Omit<User, "nmae">;
const a: A = { id: 1, email: "a@x.com" };
```

Does it compile?

<details><summary>Answer</summary>

No. I ran it: `error TS2741: Property 'name' is missing in type '{ id: number; email: string; }' but required in type 'A'.` The typo `"nmae"` removed nothing, so `A` is still the whole `User`, and `name` is still needed. `Omit` did not warn about the typo.

</details>

**B. Fix the bug**

```ts
function createUser(input: Partial<NewUser>) {
  rows.push(input);
}
```

A signup with an empty form saves an empty user. Change one line.

<details><summary>Answer</summary>

Change the parameter to `input: NewUser`. Now `createUser({})` is `error TS2739: Type '{}' is missing the following properties from type 'NewUser': name, email`. `Partial` belongs in an update function.

</details>

**C. Write it yourself**

Open `practice/06-utility-types.ts` and finish the 13 tasks: seven types built with utility types (no retyped fields), five small functions, and one bonus `DropKind`. The file must compile under strict mode, and also with the flag `--noUncheckedIndexedAccess`.

```bash
cd learn/typescript/practice
npm install
node --test 06-utility-types.test.ts
```

Several tests write a small file with `// @ts-expect-error` lines. A wrong type makes the real compiler report an error, and the test fails.

More practice: level 4 of the [TypeScript coding workbook](typescript-coding-workbook.md#level-4-utility-types-and-api-data) (tasks 13 to 16, with hints and answers).

<details><summary>One possible answer</summary>

```ts
export type NewUser = Omit<User, "id">;
export type UserPatch = Partial<Omit<User, "id">>;
export type UserRow = Pick<User, "id" | "name">;
export type PublicUser = Omit<User, "passwordHash">;
export type FrozenUser = Readonly<User>;
export type RoleActions = Record<Role, string[]>;

export type LoadedUser = Awaited<ReturnType<typeof loadUser>>;
export type SaveArgs = Parameters<typeof saveUser>;

export function applyPatch(user: User, patch: UserPatch): User {
  return { ...user, ...patch };
}

export function toRow(user: User): UserRow {
  return { id: user.id, name: user.name };
}
export function toPublic(user: User): PublicUser {
  const { passwordHash, ...rest } = user;
  return rest;
}

export function scoreOrZero(scores: Record<string, number>, name: string): number {
  return scores[name] ?? 0;
}

export function can(actions: RoleActions, role: Role, action: string): boolean {
  return actions[role].includes(action);
}

export type DropKind<T> = T extends unknown ? Omit<T, "kind"> : never;
```

Look at the pattern: no field is typed twice, and each new type says in one line what it does to `User`. `toRow` and `toPublic` build the object by hand because types vanish at run time: a type can say "no password", but only the code removes it. `scoreOrZero` uses `??`, not `||`, so a real score of `0` is kept.

</details>

## 12. Interview question

**Q:** How do you type the create, update and list shapes of one entity without copying the type? What are the traps?

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** one `User` type and three near copies (create without id, update with everything optional, list with a few fields). Copies drift. A new field is added in one place, and the others are quietly wrong.
2. **How it works:** utility types build new types from `User`. `Omit<User, "id">` for create, `Partial<Omit<User, "id">>` for update, `Pick<User, "id" | "name">` for a list row. They are mapped types: `Partial<T>` is `{ [K in keyof T]?: T[K] }`, a loop over the keys. `ReturnType`, `Parameters` and `Awaited` read the types of a function, so I do not type an API result twice.
3. **Tradeoff:** `Omit` does not check the key names, so a typo is silent. `Omit` on a union keeps only the shared keys. `Partial` makes `{}` valid, so it must not be used for create. `Record<string, T>` hides a missing key unless `noUncheckedIndexedAccess` is on. Types vanish at run time, so data from outside still needs a check.
4. **My example:** an idea, to fill in with a real case: a Prisma-style create input and update input, or the props of a React card that takes `Pick<User, "name" | "email">`. I will add a real project and its real field names only after I confirm them.

</details>

## 13. Explain it back

Close this file. Explain utility types to a new junior, in 4 parts (problem, how, tradeoff, my example). Include one trap. Then write your best version below and run `/explain-check typescript utility types` or ask the `explain-coach` agent to review it.

### My explanation

<write here>

### Coach feedback

<the explain-coach agent writes here>

## 14. Review questions (day 1, 3, 7, 21)

1. Why do we build `NewUser` with `Omit<User, "id">` and not type its fields again?
2. What is the difference between `Pick` and `Omit`, and which one reports a typo in the key?
3. What is `ReturnType<typeof f>` when `f` is an `async` function, and how do you get the real result type?
4. Draw the picture from card 1 from memory: one `User` and three new types built from it, each with the tool that makes it.

<details><summary>Answers</summary>

1. One source of truth. When `User` changes, `NewUser` follows. A hand copy is quietly wrong.
2. `Pick` keeps only the listed fields. `Omit` removes the listed fields and keeps the rest. `Pick` reports a typo (`TS2344`). `Omit` does not.
3. It is a `Promise` of the result. Use `Awaited<ReturnType<typeof f>>`.
4. `User` in the middle. `Omit<User, "id">` gives `NewUser`. `Partial<Omit<User, "id">>` gives `UserPatch`. `Pick<User, "id" | "name">` gives `UserRow`.

</details>

## 15. Go deeper (optional)

<details><summary>Checked on, other tools, and what comes later</summary>

- **Checked on 2026-12-02** with tsc 7.0.2 (the native compiler) and Node 22.23.5, against the Handbook pages "Utility Types", "Mapped Types" and "Keyof Type Operator", and against the compiler's own `lib.es5.d.ts`. In that file `NonNullable<T>` is `T & {}`, and `Omit<T, K extends keyof any>` is `Pick<T, Exclude<keyof T, K>>`.
- **Other tools** on the Handbook page: `ConstructorParameters`, `InstanceType`, `NoInfer`, `ThisParameterType`, `OmitThisParameter`, `ThisType`, and the text tools `Uppercase`, `Lowercase`, `Capitalize` and `Uncapitalize`.
- **`Partial<Record<K, T>>`:** a map where some of the known keys may be missing. Its values are `T | undefined`, so the missing key is typed honestly.
- **Deep versions:** `Partial` and `Readonly` are shallow. A `DeepPartial<T>` needs a type that calls itself, which is lesson 09 (planned).
- **Generics:** the `<T>` in `MyPartial<T>` is a **type parameter**. [Lesson 05](05-generics.md) explains how to write your own.
- **`any`, `unknown` and `never`:** `Exclude` and `Extract` produce `never` for members that do not match. That is [lesson 07](07-any-unknown-and-never.md).

</details>

## Connected lessons

- [Why TypeScript and how it compiles](01-why-typescript-and-how-it-compiles.md) - utility types vanish at run time, and data from outside needs a real check.
- [Basic types and inference](02-basic-types-and-inference.md) - tuples, the shape of `Parameters`.
- [Type vs interface](03-type-vs-interface.md) - a mapped type can only be a `type`, not an `interface`.
- [Union types and narrowing](04-union-types-and-narrowing.md) - `Exclude`, `Extract` and the `Omit` on a union trap.
- [Generics](05-generics.md) - the `<T>` brackets, and how `Partial<T>` and `Pick<T, K>` take a type as input.
- Mapped and conditional types (lesson 09, planned) - the full story behind card 6 and card 7.
- [TypeScript coding workbook](typescript-coding-workbook.md), level 4 - more practice with `Partial`, `Omit` and API data.
