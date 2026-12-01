# TypeScript coding workbook

**Written:** 2026-12-01 · **Checked with:** `tsc` 7.0.2 in strict mode and Node 22 · **For:** Software Engineer and Senior Software Engineer interviews

This is a hands-on set of 16 coding tasks. You write real TypeScript, and a test tells you if it is right. The tasks go from easy to hard. They use the same ideas interviewers ask about: unions, narrowing, generics, utility types and typing API data.

Reading about types is not the same as writing them. Do these with the lessons open on one side and the editor on the other.

## How to use it

1. Open a terminal in `learn/typescript/practice` and install the compiler once:

```bash
cd learn/typescript/practice && npm install
```

2. Pick a level. Each level is one file with four tasks, and the instructions are in the comments of that file. Write your code where it says `// your code here`.
3. Run the tests for that level:

```bash
node --test workbook-1-shapes.test.ts
```

4. Every test failing at the start is normal. Fix one task at a time until all pass.
5. Try for 10 minutes before you open the hint. Open the answer last.

**How the tests work.** Each test file does two things. It runs your functions with real values. It also runs the real TypeScript compiler on small pieces of code, to prove your types accept good code and reject bad code. A line marked `@ts-expect-error` must fail to compile, or the test fails.

| Level | File | Tasks | You practice |
|---|---|---|---|
| 1 | `workbook-1-shapes.ts` | 1 to 4 | literal unions, optional fields, `Record`, tuples |
| 2 | `workbook-2-narrowing.ts` | 5 to 8 | `typeof`, discriminated unions, `never`, type guards, `unknown` |
| 3 | `workbook-3-generics.ts` | 9 to 12 | type parameters, constraints, generic classes |
| 4 | `workbook-4-utility-and-api.ts` | 13 to 16 | `Partial`, `Omit`, `keyof`, typed API data |

**Do not write `any` and do not use `as` to make an error go away.** If you reach for them, the type is telling you something. Read the error first.


---

## Level 1: shapes and inference

Types for plain data. You write a union, an optional field and a readonly tuple. File: `workbook-1-shapes.ts`.

### Task 1: Write the types for a user

A user has an id (number), a name (string), a role and an optional email (string). The role is exactly one of three words: `admin`, `member` or `guest`. Write the types `Role` and `User`.

<details><summary>💡 Hint</summary>

A set of exact words is a union of string literals: `"a" | "b"`. An optional property has a `?` after its name.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export type Role = "admin" | "member" | "guest";

export type User = { id: number; name: string; role: Role; email?: string };
```

**Why interviewers ask it:** Interviewers watch whether you reach for `string` (too wide) or a literal union (the compiler can then catch `"owner"`).

</details>

### Task 2: Optional values and empty strings

Return the user's email, or the text `no email` when there is none. An empty string is a real value and must stay an empty string.

<details><summary>💡 Hint</summary>

`||` treats `""` as missing. The `??` operator only treats `null` and `undefined` as missing.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export function getEmail(user: User): string {
  return user.email ?? "no email";
}
```

**Why interviewers ask it:** This is the `0` and `""` trap from the truthiness question. It shows you know the difference between falsy and missing.

</details>

### Task 3: Build a lookup object

Turn a list of users into an object that finds a user by id. If two users share an id, the later one wins.

<details><summary>💡 Hint</summary>

Start with `const index: Record<number, User> = {}` and fill it in a loop.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export function indexById(users: readonly User[]): Record<number, User> {
  const index: Record<number, User> = {};
  for (const user of users) {
    index[user.id] = user;
  }
  return index;
}
```

**Why interviewers ask it:** `Record<K, V>` is the everyday type for a lookup table. A common follow-up: what is the type of a missing key? (It says `User`, but it is really `undefined`. The flag `noUncheckedIndexedAccess` fixes that.)

</details>

### Task 4: A readonly tuple

Return `[smallest, biggest]` for a list of numbers. Throw `new Error("empty list")` for an empty list. The result is a readonly tuple, so callers cannot change it.

<details><summary>💡 Hint</summary>

`Math.min(...numbers)` and `Math.max(...numbers)` do the work. Check for the empty list first.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export function minMax(numbers: readonly number[]): readonly [number, number] {
  if (numbers.length === 0) throw new Error("empty list");
  return [Math.min(...numbers), Math.max(...numbers)];
}
```

**Why interviewers ask it:** A tuple is an array with a fixed length and a type for each place. `readonly` stops callers from changing what you return.

</details>


---

## Level 2: unions, narrowing and data from outside

A check like `typeof` makes a type smaller. This is where TypeScript earns its keep. File: `workbook-2-narrowing.ts`.

### Task 5: Narrow a union with typeof

Turn `string | number | null` into a number. A number stays the same, except `NaN` becomes 0. A string is trimmed and turned into a number with `Number()`. An empty string or a result of `NaN` becomes 0. `null` becomes 0.

<details><summary>💡 Hint</summary>

Handle `null` first. Then `typeof x === "number"`. After both checks the compiler knows `x` is a string.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export function toNumber(x: string | number | null): number {
  if (x === null) return 0;
  if (typeof x === "number") return Number.isNaN(x) ? 0 : x;
  const trimmed = x.trim();
  if (trimmed === "") return 0;
  const n = Number(trimmed);
  return Number.isNaN(n) ? 0 : n;
}
```

**Why interviewers ask it:** Each check makes the type smaller. Say it out loud: "after this line, x can only be a string".

</details>

### Task 6: A discriminated union with an exhaustive check

`ApiState` is `loading`, `error` (with a message) or `success` (with items). Write `render`: loading gives `Loading...`, an error gives `Error: ` and the message, success with no items gives `No items`, otherwise the items joined with `, `. Use a `switch` on `state.status`, and call `assertNever(state)` in the default branch.

<details><summary>💡 Hint</summary>

Inside `case "error":` the compiler knows `state.message` exists. In `default`, `state` has the type `never`, so `assertNever(state)` compiles. Add a fourth status to the union and it stops compiling.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export type ApiState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; items: string[] };

export function render(state: ApiState): string {
  switch (state.status) {
    case "loading":
      return "Loading...";
    case "error":
      return "Error: " + state.message;
    case "success":
      return state.items.length === 0 ? "No items" : state.items.join(", ");
    default:
      return assertNever(state);
  }
}
```

**Why interviewers ask it:** This is the most asked TypeScript pattern for state. The `never` check turns "I forgot a case" from a runtime bug into a compile error.

</details>

### Task 7: Write a type guard

Write `isPerson(x: unknown): x is Person`. It is true only for an object with a number `id`, a string `name`, and an `age` that is missing or a number. `null`, arrays and other types are false.

<details><summary>💡 Hint</summary>

Check `typeof x !== "object" || x === null || Array.isArray(x)` first. Then read the fields through `x as Record<string, unknown>` and check each one with `typeof`.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export type Person = { id: number; name: string; age?: number };

export function isPerson(x: unknown): x is Person {
  if (typeof x !== "object" || x === null || Array.isArray(x)) return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.id === "number" &&
    typeof o.name === "string" &&
    (o.age === undefined || typeof o.age === "number")
  );
}
```

**Why interviewers ask it:** The return type `x is Person` is a promise to the compiler. If your checks are weaker than the type, you made `as` with extra steps.

</details>

### Task 8: Check JSON at the border

Turn JSON text into a `Person` without trusting it. Bad JSON gives `{ ok: false, error: "invalid JSON" }`. Good JSON of the wrong shape gives `{ ok: false, error: "not a person" }`. Otherwise give `{ ok: true, value }`. Use `isPerson`.

<details><summary>💡 Hint</summary>

`JSON.parse` throws on bad text, so wrap it in `try` and `catch`. Its result is `any`, so put it in a variable typed `unknown` before you check it.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

export function parsePerson(text: string): ParseResult<Person> {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "invalid JSON" };
  }
  if (!isPerson(data)) return { ok: false, error: "not a person" };
  return { ok: true, value: data };
}
```

**Why interviewers ask it:** Lesson 01 says types vanish at run time. This is the answer to "how do you type an API response safely": check once where the data comes in.

</details>


---

## Level 3: generics

A generic is a type you fill in later. One function, many types, and the type is kept. File: `workbook-3-generics.ts`.

### Task 9: Your first generic

Return the first item of a list, or `undefined` for an empty list. The result type must be `T | undefined`.

<details><summary>💡 Hint</summary>

`items[0]` is the whole answer. The work is in the signature: `T` is filled in by whatever list the caller passes.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export function first<T>(items: readonly T[]): T | undefined {
  return items[0];
}
```

**Why interviewers ask it:** "What is a generic?" A type that you fill in later, like a function parameter. The caller gets `number | undefined` for a list of numbers, not `any`.

</details>

### Task 10: Change every value, keep the keys

Return a new object with the same keys, where every value goes through `fn`. `mapValues({ a: "xx" }, s => s.length)` is `{ a: 2 }`. Do not change the input.

<details><summary>💡 Hint</summary>

Two type parameters: `T` for the values in, `U` for the values out. Loop over `Object.keys(obj)`.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export function mapValues<T, U>(obj: Record<string, T>, fn: (value: T) => U): Record<string, U> {
  const result: Record<string, U> = {};
  for (const key of Object.keys(obj)) {
    result[key] = fn(obj[key]);
  }
  return result;
}
```

**Why interviewers ask it:** Two type parameters show you understand that the input type and the output type can differ.

</details>

### Task 11: Group items by a key

Put each item in a list under the key that `getKey` gives. `groupBy(["a", "bb", "cc"], s => s.length)` is `{ 1: ["a"], 2: ["bb", "cc"] }`. The result type is `Partial<Record<K, T[]>>`, because a key that nobody used has no list.

<details><summary>💡 Hint</summary>

Read the old list with `groups[key] ?? []`, push the item, and write the list back.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export function groupBy<T, K extends string | number>(
  items: readonly T[],
  getKey: (item: T) => K
): Partial<Record<K, T[]>> {
  const groups: Partial<Record<K, T[]>> = {};
  for (const item of items) {
    const key = getKey(item);
    const list = groups[key] ?? [];
    list.push(item);
    groups[key] = list;
  }
  return groups;
}
```

**Why interviewers ask it:** `K extends string | number` is a constraint: any key type is not allowed, because object keys must be strings or numbers. The `Partial` is the honest type.

</details>

### Task 12: A generic class

Write a stack (last in, first out). `push` adds to the top. `pop` removes and returns the top. `peek` returns the top without removing it. Both give `undefined` when the stack is empty. `size` is a getter with the number of items.

<details><summary>💡 Hint</summary>

Keep the items in a `private items: T[] = []`. A `private` field is hidden from callers by the compiler.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export class Stack<T> {
  private items: T[] = [];
  push(item: T): void {
    this.items.push(item);
  }
  pop(): T | undefined {
    return this.items.pop();
  }
  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }
  get size(): number {
    return this.items.length;
  }
}
```

**Why interviewers ask it:** Classes with a type parameter are how `Array<T>`, `Map<K, V>` and `Promise<T>` are built. Say what `private` does and what it does not do (it vanishes at run time).

</details>


---

## Level 4: utility types and API data

Build new types from old ones, and type what comes from the network. File: `workbook-4-utility-and-api.ts`.

### Task 13: Utility types: Partial and Omit

`TodoChanges` is every field of `Todo` except `id`, and each one is optional. Build it from `Todo` with `Omit` and `Partial`. Then write `updateTodo`, which returns a new todo with the changes applied and does not touch the old one.

<details><summary>💡 Hint</summary>

`Omit<Todo, "id">` removes a key. `Partial<...>` makes every key optional. Put one inside the other. Copy with `{ ...todo, ...changes }`.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export type Todo = { id: number; title: string; done: boolean; note?: string };

export type TodoChanges = Partial<Omit<Todo, "id">>;

export function updateTodo(todo: Todo, changes: TodoChanges): Todo {
  return { ...todo, ...changes };
}
```

**Why interviewers ask it:** Utility types keep one source of truth. Add a field to `Todo` and `TodoChanges` follows. Copying the fields by hand is the mistake to avoid.

</details>

### Task 14: A response with data or an error

A response has either data or an error, never both: `{ data: T, error: null }` or `{ data: null, error: string }`. Write `ApiResponse<T>` and `unwrapOr`, which gives the data or the fallback. Data can be `0`, `""` or `false`, and those are real values.

<details><summary>💡 Hint</summary>

Check `response.error !== null` and not `response.data`. After that check the compiler knows which half of the union you hold.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export type ApiResponse<T> = { data: T; error: null } | { data: null; error: string };

export function unwrapOr<T>(response: ApiResponse<T>, fallback: T): T {
  if (response.error !== null) return fallback;
  return response.data;
}
```

**Why interviewers ask it:** A union of two exact shapes makes the wrong state impossible to write. `{ data: 1, error: "x" }` does not compile.

</details>

### Task 15: keyof: read a property and keep its type

`getProp(obj, key)` returns `obj[key]` and keeps its exact type. The key must be a real key of the object. `pluck(items, key)` takes one property from every item: `pluck(users, "name")` is `string[]`.

<details><summary>💡 Hint</summary>

`K extends keyof T` limits the key to the object's own keys. The return type `T[K]` means "the type of the property K of T". For `pluck`, use `items.map`.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

export function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}
```

**Why interviewers ask it:** This is the classic generics constraint question. The compiler rejects `getProp(obj, "c")` before the code runs.

</details>

### Task 16: Fetch JSON and check it

Call `fetcher(url)`. If `response.ok` is false, throw `new Error("HTTP " + response.status)` without parsing. Otherwise read `response.json()` and return `parse(value)`. The type `T` comes from `parse`.

<details><summary>💡 Hint</summary>

`response.json()` gives `unknown`. Only your `parse` function turns it into `T`. In real code `parse` could be a Zod schema or your own guard from task 8.

</details>

<details><summary>✅ Answer (try first)</summary>

```ts
export type Fetcher = (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

export async function fetchTyped<T>(url: string, parse: (data: unknown) => T, fetcher: Fetcher): Promise<T> {
  const response = await fetcher(url);
  if (!response.ok) throw new Error("HTTP " + response.status);
  return parse(await response.json());
}
```

**Why interviewers ask it:** This ties the workbook together: no `as User`, no `any`. The caller passes a checker and gets a type that is true.

</details>


---

## After the workbook

Say these out loud, without looking. If you get stuck, go back to the task that taught it.

1. Why does `{ ...todo, ...changes }` not change the old todo? (task 13)
2. What is the difference between `x as User` and `isPerson(x)`? (tasks 7 and 8)
3. Why is the result of `groupBy` a `Partial`? (task 11)
4. What does `K extends keyof T` stop? (task 15)
5. What happens at run time to every type in this file? (lesson 01)

## Connected lessons

- [01 Why TypeScript and how it compiles](01-why-typescript-and-how-it-compiles.md): types vanish at run time, so check data at the border (tasks 7, 8, 16).
- [02 Basic types and inference](02-basic-types-and-inference.md): tuples and literal types (tasks 1 to 4).
- [03 Type vs interface](03-type-vs-interface.md): shaping data (tasks 1, 13, 14).
- [04 Union types and narrowing](04-union-types-and-narrowing.md): `typeof`, `in` and `never` (tasks 5 to 8).
- Generics (tasks 9 to 12, 15) and utility types (tasks 13 and 15) are the planned lessons 05 and 06. This workbook is a hands-on first look at them.

## Watch and play

- [TypeScript Playground](https://www.typescriptlang.org/play): paste any answer and hover over names to see the types the compiler chose.
- [TypeScript Handbook: Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript Handbook: Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
