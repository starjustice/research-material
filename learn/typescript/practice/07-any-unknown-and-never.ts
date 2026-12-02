// Lesson 07: any, unknown and never. Write the bodies so the file compiles under strict mode
// and every test passes. Do not use the word any and do not use as. The test reads this file.
// Run:  node --test 07-any-unknown-and-never.test.ts

export type ParseOutcome = { ok: true; value: unknown } | { ok: false; message: string };

// Task 1: turn JSON text into a value with JSON.parse. JSON.parse gives back any.
// Add a return type yourself so callers get a locked box (unknown), not an open one.
export function parseJson(text: string) {
  // your code here
}

// Task 2: describe a value of unknown type. Open the box with checks, never with as.
// string -> "text: " and the string. number -> "number: " and the number.
// null -> "null". an array -> "list of " and its length. anything else -> "something else".
// Watch out: typeof null is "object".
export function describeValue(x: unknown): string {
  // your code here
}

// Task 3: in a catch block the thrown value is unknown. Turn it into text.
// An Error -> its message. A string -> that string. Anything else -> "unknown error".
export function errorMessage(e: unknown): string {
  // your code here
}

// Task 4: tryParse never throws. Good JSON -> { ok: true, value }.
// Bad JSON -> { ok: false, message } where message comes from errorMessage(e).
// Use try and catch. Do not write a type on the catch variable: strict mode makes it unknown.
export function tryParse(text: string): ParseOutcome {
  // your code here
}

// Task 5: read a name from data you do not trust. If x is an object that is not null
// and has a name that is a string, return the name. Otherwise return undefined.
// Hint: typeof x === "object", x !== null, "name" in x, then typeof x.name.
export function readName(x: unknown): string | undefined {
  // your code here
}

// Task 6: fail throws an Error with the message. Its return type is never, because
// no value ever comes back. Keep the type never: the test checks that the compiler uses it.
export function fail(message: string): never {
  // your code here
}

// Task 7: firstDefined gives a if it is not undefined, otherwise b. "" is a real value.
// If both are undefined, call fail("both are missing"). The return type stays string.
// Do not use ! and do not use as: after the call to fail the compiler knows the value is a string.
export function firstDefined(a: string | undefined, b: string | undefined): string {
  // your code here
}
