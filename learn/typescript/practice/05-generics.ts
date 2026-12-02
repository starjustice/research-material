// Lesson 05: generics. Write the bodies and the two types so the file compiles
// under strict mode and every test passes. Do not use any.
// Run:  node --test 05-generics.test.ts

// Task 1: the last item of the list, or undefined for an empty list.
// The result type is T | undefined, so a caller must check it.
export function lastOf<T>(items: readonly T[]): T | undefined {
  // your code here
}

// Task 2: return the longer one. On a tie return the first one (a).
// Both values and the result are the same T. T must have a length (a constraint).
// Add the constraint to the signature. Strings and arrays must work.
export function longest<T>(a: T, b: T): T {
  // your code here
}

// Task 3: return a new array sorted from smallest to largest by item[key].
// Do not change the input array. The key must be a real key of the item (K extends keyof T).
// Add the constraint to the signature.
export function sortBy<T, K>(items: readonly T[], key: K): T[] {
  // your code here
}

// Task 4: write the type. An ApiResult<T> is one of two shapes:
//   success: { ok: true, data } where data has the type T
//   failure: { ok: false, error } where error is a string
// Then write ok (builds a success) and fail (builds a failure).
// fail returns ApiResult<never> so it fits any ApiResult<T>.
export type ApiResult<T> = never; // replace this line

export function ok<T>(data: T): ApiResult<T> {
  // your code here
}
export function fail(error: string): ApiResult<never> {
  // your code here
}

// Task 5: a success gets its data changed by fn. A failure is returned as it is, and fn is not called.
export function mapResult<T, U>(result: ApiResult<T>, fn: (data: T) => U): ApiResult<U> {
  // your code here
}

// Task 6: the data of a success, or the fallback for a failure.
// The fallback must have the same type as the data.
export function unwrapOr<T>(result: ApiResult<T>, fallback: T): T {
  // your code here
}

// Task 7: write the type with a default type parameter.
// Page<T, Cursor> has items (a list of T) and next (a Cursor, or null when there is no next page).
// Cursor is a string unless you say otherwise: Page<User> means Page<User, string>.
export type Page<T, Cursor> = never; // replace this line
