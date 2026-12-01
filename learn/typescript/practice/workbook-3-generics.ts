// Workbook level 3: generics. A generic is a type that you fill in later, like a function
// parameter, so one function can keep the exact type of what you give it.
// Do not change the signatures. Run:  node --test workbook-3-generics.test.ts

// Task 9: the first item, or undefined for an empty array.
// The result type must be T | undefined, so callers are forced to check it.
export function first<T>(items: readonly T[]): T | undefined {
  // your code here
}

// Task 10: keep the keys, change every value with fn. mapValues({ a: "xx" }, s => s.length) is { a: 2 }.
export function mapValues<T, U>(obj: Record<string, T>, fn: (value: T) => U): Record<string, U> {
  // your code here
}

// Task 11: put each item in a list under the key that getKey gives.
// groupBy(["a", "bb", "cc"], s => s.length) is { 1: ["a"], 2: ["bb", "cc"] }.
// The result is Partial, because a key that nobody used has no list.
export function groupBy<T, K extends string | number>(
  items: readonly T[],
  getKey: (item: T) => K
): Partial<Record<K, T[]>> {
  // your code here
}

// Task 12: a stack (last in, first out). push adds to the top. pop removes and returns the top.
// peek returns the top without removing it. Both return undefined when the stack is empty.
// size is a getter that gives the number of items.
export class Stack<T> {
  // your code here (a private field, and the four members)
  push(item: T): void {
    // your code here
  }
  pop(): T | undefined {
    // your code here
  }
  peek(): T | undefined {
    // your code here
  }
  get size(): number {
    // your code here
  }
}
