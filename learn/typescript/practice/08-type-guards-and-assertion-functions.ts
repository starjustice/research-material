// Lesson 08: type guards and assertion functions. Write the bodies so the file compiles
// under strict mode and every test passes. Do not change the types or the signatures.
// Run:  node --test 08-type-guards-and-assertion-functions.test.ts

export type User = { name: string; age: number };

// Task 1: a type guard. True only for an object with a string name and a number age.
// null, arrays, numbers, strings and objects with a missing or wrong field are false.
// Remember: typeof null is "object". Extra fields are fine. Do not use as.
export function isUser(v: unknown): v is User {
  // your code here
}

// Task 2: an assertion function. If v is a User, do nothing.
// If not, throw new Error("Not a user"). Use isUser.
export function assertIsUser(v: unknown): asserts v is User {
  // your code here
}

// Task 3: the general version. If cond is truthy, do nothing.
// If not, throw new Error(msg).
export function assert(cond: unknown, msg: string): asserts cond {
  // your code here
}

// Task 4: true for everything except null and undefined (0, "" and false are defined).
// After items.filter(isDefined) the compiler must give you T[] with no null or undefined.
export function isDefined<T>(x: T | null | undefined): x is T {
  // your code here
}

// Task 5: the names of the users in the list, skipping null and undefined.
// Use filter with isDefined, then map.
export function namesOf(items: (User | null | undefined)[]): string[] {
  // your code here
}

// Task 6: turn JSON text into a User without trusting it.
// Invalid JSON, or valid JSON that is not a User, gives null. Use isUser.
// JSON.parse returns any, so put its result in a variable of type unknown first.
export function parseUser(text: string): User | null {
  // your code here
}
