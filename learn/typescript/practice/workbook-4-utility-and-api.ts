// Workbook level 4: utility types and typed API data. Utility types build a new type
// from an old one: Partial makes every key optional, Omit removes keys.
// Do not change the signatures. Run:  node --test workbook-4-utility-and-api.test.ts

export type Todo = { id: number; title: string; done: boolean; note?: string };

// Task 13: TodoChanges is every field of Todo except id, and each one is optional.
// Build it from Todo with Omit and Partial, do not retype the fields.
// updateTodo returns a NEW todo with the changes applied. It must not change the old one.
export type TodoChanges = unknown;
export function updateTodo(todo: Todo, changes: TodoChanges): Todo {
  // your code here
}

// Task 14: a response has either data or an error, never both.
// With data: { data: T, error: null }. With an error: { data: null, error: string }.
// unwrapOr returns the data, or the fallback when there is an error.
// Careful: data can be 0, "" or false. Those are real values, not errors.
export type ApiResponse<T> = unknown;
export function unwrapOr<T>(response: ApiResponse<T>, fallback: T): T {
  // your code here
}

// Task 15: read one property, and keep its exact type.
// getProp({ a: 1, b: "x" }, "a") has type number. The key must be a real key of the object.
export function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  // your code here
}
// pluck takes one property from every item. pluck(users, "name") gives string[].
export function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  // your code here
}

// Task 16: fetch JSON and check it before you trust it.
// Call fetcher(url). If response.ok is false, throw new Error("HTTP " + response.status).
// Otherwise read response.json() and return parse(thatValue). The type T comes from parse.
export type Fetcher = (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;
export async function fetchTyped<T>(url: string, parse: (data: unknown) => T, fetcher: Fetcher): Promise<T> {
  // your code here
}
