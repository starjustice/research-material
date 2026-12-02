// Lesson 06: utility types. Build each new type from User with a utility type.
// Do not retype the fields. Do not change the names or the signatures.
// Run:  node --test 06-utility-types.test.ts
// The tests also run the real TypeScript compiler (strict mode) on this file.

export type User = { id: number; name: string; email: string; passwordHash: string };
export type Role = "admin" | "editor" | "viewer";
export type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number };

// Task 1: NewUser has every User field except id (the database makes the id). Use Omit.
export type NewUser = unknown; // your code here

// Task 2: UserPatch has every field except id, and each one is optional. Use Partial and Omit.
export type UserPatch = unknown; // your code here

// Task 3: UserRow has only id and name. Use Pick.
export type UserRow = unknown; // your code here

// Task 4: PublicUser has everything except passwordHash. Use Omit.
export type PublicUser = unknown; // your code here

// Task 5: FrozenUser has all the User fields, and none of them can be changed. Use Readonly.
export type FrozenUser = unknown; // your code here

// Task 6: RoleActions gives each Role a list of action names (strings). Use Record.
// Every role must be there. A missing role is a compile error.
export type RoleActions = unknown; // your code here

// These two functions are given. Read them, do not change them.
export async function loadUser(id: number) {
  return { id, name: "User " + id, email: "u" + id + "@x.com", passwordHash: "x" };
}
export function saveUser(name: string, age: number, notify: boolean): string {
  return "saved " + name + " " + age + (notify ? " and told them" : "");
}

// Task 7: LoadedUser is the type of the user you get AFTER awaiting loadUser(...).
// Use ReturnType and Awaited together. Hint: ReturnType alone gives a Promise.
export type LoadedUser = unknown; // your code here

// Task 8: SaveArgs is the list of arguments of saveUser, as a tuple. Use Parameters.
export type SaveArgs = unknown; // your code here

// Task 9: applyPatch returns a NEW user with the patch applied. It must not change the old user.
export function applyPatch(user: User, patch: UserPatch): User {
  // your code here
}

// Task 10: toRow returns an object with only id and name. toPublic returns the user without passwordHash.
// The run time result must match the type: no extra fields.
export function toRow(user: User): UserRow {
  // your code here
}
export function toPublic(user: User): PublicUser {
  // your code here
}

// Task 11: scoreOrZero returns the score of a name, or 0 when the name is not in the map.
// A Record<string, number> can lie: a missing name gives undefined at run time.
// The file must also compile with the flag --noUncheckedIndexedAccess (the tests check it).
export function scoreOrZero(scores: Record<string, number>, name: string): number {
  // your code here
}

// Task 12: can says if the role is allowed to do the action, using the RoleActions map.
export function can(actions: RoleActions, role: Role, action: string): boolean {
  // your code here
}

// Task 13 (bonus, the Omit on a union trap): DropKind<T> removes the kind field from EACH member
// of a union and keeps the other fields of that member. Omit<Shape, "kind"> does not do this.
// Pattern to copy: T extends unknown ? Omit<T, "kind"> : never
export type DropKind<T> = T; // your code here
