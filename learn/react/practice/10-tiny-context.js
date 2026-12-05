// Lesson 10: Context. A tiny context and "who draws again", in plain JavaScript.
//
// No React needed. Run the tests with:
//   node --test learn/react/practice/10-tiny-context.test.js
//
// TASK 1: createContext(defaultValue), provide(ctx, value, fn), read(ctx)
//   createContext returns a context object. Its shape is up to you.
//   read(ctx) gives the value of the closest provide around it,
//   or the default when there is no provide.
//   provide(ctx, value, fn) runs fn with ctx set to value and returns
//   what fn returns. After fn ends, read(ctx) gives the old value
//   again. This must also happen when fn throws an error.
//
// TASK 2: whoDrawsAgain(components, before, after)
//   components is a list like [{ name: "Avatar", reads: ["user"] }].
//   before and after are the context values, like { user: "Ann" }.
//   Return the names of the components that read at least one
//   context whose value changed, in the order of components.
//   "Changed" means Object.is(before[name], after[name]) is false,
//   the same check React uses.

function createContext(defaultValue) {
  throw new Error("createContext is not written yet");
}

function provide(ctx, value, fn) {
  throw new Error("provide is not written yet");
}

function read(ctx) {
  throw new Error("read is not written yet");
}

function whoDrawsAgain(components, before, after) {
  throw new Error("whoDrawsAgain is not written yet");
}

module.exports = { createContext, provide, read, whoDrawsAgain };
