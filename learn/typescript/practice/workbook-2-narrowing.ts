// Workbook level 2: unions, narrowing and checking data from outside.
// Do not change the types or the function signatures. Run:  node --test workbook-2-narrowing.test.ts

export type ApiState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; items: string[] };

export type Person = { id: number; name: string; age?: number };

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

// Task 5: a number stays the same, except NaN becomes 0. A string is trimmed, then turned into
// a number with Number(); an empty string or a result of NaN becomes 0. null becomes 0.
export function toNumber(x: string | number | null): number {
  // your code here
}

// Task 6: loading -> "Loading..."   error -> "Error: " + message
// success with no items -> "No items"   success -> the items joined with ", "
// Use a switch on state.status. In the default branch call assertNever(state),
// so the compiler tells you when someone adds a new status.
export function assertNever(x: never): never {
  throw new Error("Unexpected value: " + JSON.stringify(x));
}
export function render(state: ApiState): string {
  // your code here
}

// Task 7: a type guard. True only for an object with a number id, a string name,
// and an age that is either missing or a number. null, arrays and other types are false.
// After `if (isPerson(v))`, the compiler must treat v as a Person.
export function isPerson(x: unknown): x is Person {
  // your code here
}

// Task 8: turn JSON text into a Person without trusting it.
// Not valid JSON -> { ok: false, error: "invalid JSON" }
// Valid JSON but not a Person -> { ok: false, error: "not a person" }
// Otherwise -> { ok: true, value: the person }. Use isPerson.
export function parsePerson(text: string): ParseResult<Person> {
  // your code here
}
