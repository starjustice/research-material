// Workbook level 1: shapes and inference. Write the types and the function bodies so
// the file compiles under strict mode and every test passes.
// Do not change the function signatures. Run:  node --test workbook-1-shapes.test.ts

// Task 1: write the two types.
// Role is exactly one of "admin", "member" or "guest".
// User has: id (number), name (string), role (Role), and an optional email (string).
export type Role = unknown;
export type User = unknown;

// Task 2: return the user's email, or "no email" when there is none.
// Careful: an empty string "" is a real value, so it must stay "".
export function getEmail(user: User): string {
  // your code here
}

// Task 3: build an object that finds a user by id. If two users share an id, the later one wins.
export function indexById(users: readonly User[]): Record<number, User> {
  // your code here
}

// Task 4: return [smallest, biggest]. Throw new Error("empty list") for an empty array.
// The result is a readonly tuple, so callers cannot change it.
export function minMax(numbers: readonly number[]): readonly [number, number] {
  // your code here
}
