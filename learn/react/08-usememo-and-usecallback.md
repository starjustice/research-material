# 08. useMemo and useCallback

> **Subject:** React · **Lesson:** 08 · **Made:** 2026-12-21 · **Status:** learning
>
> **You will be able to:** explain what `useMemo` and `useCallback` keep between draws, why `memo` needs stable props to skip a draw, and when not to use them.
>
> **Before this:** [useRef](07-useref.md) · **Next:** Custom hooks (planned)
>
> **How to read it:** one card is one idea. Guess, then press the orange bar. The blue bars hold the longer explanation.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- `useMemo` and `useCallback` do not stop the component from running. They keep the value or function the same.
- The dependency list must hold the values the saved result really reads.
- A `memo` child skips a draw only when its props are the same objects as last time.
- Use them when the value is costly to build or a `memo` child needs stable props. Not for every value.
- A memo list in ZWS saves work only if the product objects stay the same between fetches.
<!-- quick-summary:end -->

## 1. The idea: keep the same value or function

Every draw makes new things. A new array, a new function. Most of the time that is fine.

```mermaid
graph TB
    A["Draw 1: list A1, onHit F1"] -->|draw 2, no memo| B["Draw 2: new list A2, new onHit F2"]
    A -->|draw 2, with useMemo and useCallback| C["Draw 2: list A1 kept, onHit F1 kept"]
```

Notice: the component still runs on every draw. Only the value and the function are kept.

<details class="guess"><summary>🤔 Guess: does `useMemo` stop the component from running again? Press to check.</summary>

No. The component function still runs. `useMemo` only skips building the value, when its dependencies did not change.

</details>

> **Remember:** `useMemo` and `useCallback` do not stop the component from running. They keep the value or function the same.

<details class="more"><summary>📖 More detail: how useMemo checks</summary>

`useMemo(() => build(), [a, b])` stores the result and the dependencies. On the next draw, React compares each dependency with `Object.is`. If all are the same, it returns the stored result. If one changed, it runs `build()` again.

`useCallback(fn, deps)` is the same as `useMemo(() => fn, deps)`.

</details>

## 2. The example: when the value is rebuilt

```jsx
import { useMemo } from "react";

function Demo({ num }) {
  const list = useMemo(() => [1, 2, 3], [num]);
  return <p>{list.length} items</p>;
}
```

`list` is rebuilt only when `num` changes. But `list` does not use `num`. So `num` in the list is wasted. Better:

```jsx
const list = useMemo(() => [1, 2, 3], []);
```

> **Remember:** the dependency list must hold the values the saved result really reads.

## 3. The problem: a memo child skips a draw

Suppose `Child` is wrapped in `memo`. It skips a draw when its props are the same objects as last time.

```jsx
const Child = memo(function Child({ list, onHit }) {
  return <p>{list.length} items</p>;
});

function Parent() {
  const [name, setName] = useState("");
  const list = useMemo(() => [1, 2, 3], []);
  const onHit = useCallback(() => console.log("hit"), []);

  return (
    <>
      <input value={name} onChange={e => setName(e.target.value)} />
      <Child list={list} onHit={onHit} />
    </>
  );
}
```

Typing changes `name`, so `Parent` draws. Without `useMemo` and `useCallback`, `list` and `onHit` are new objects, so `Child` draws every time. With them, the props are the same, so `Child` is skipped.

> **Remember:** a `memo` child skips a draw only when its props are the same objects as last time.

## 4. The tradeoff: do not use them everywhere

- **Gain:** skips building a costly value, and lets a `memo` child skip a draw.
- **Cost:** React stores the old values and compares them on each draw. This is small, but it adds up when used everywhere.
- **Waste:** if nothing is memoized below, `useCallback` only adds work. A cheap value like `price * 2` does not need `useMemo`.
- **Wrong dependency:** a missing value gives stale results. An object that is new each fetch makes the memo rebuild every time.

> **Remember:** use them when the value is costly to build or a `memo` child needs stable props. Not for every value.

## 5. Where I used it: ZWS

In ZWS, the product list is a `memo` component. It does not need to draw on every API call, because the list changes rarely. The product list only needs to redraw when its props change.

The catch: if the product list is passed product objects that are new on every fetch, the `memo` never skips. The objects need to stay the same when the data stays the same.

> **Remember:** a memo list in ZWS saves work only if the product objects stay the same between fetches.

## 6. Practice

**A. Predict**

```jsx
const onHit = useCallback(() => console.log("hit"), []);
```

After 3 redraws of `Parent`, is `onHit` the same function each time? (Answer: yes.)

**B. Fix the bug**

```jsx
const list = useMemo(() => [1, 2, 3], [num]);
```

`list` does not use `num`. Fix the dependency list.

<details><summary>Answer</summary>

Use `[]`. The dependency list should hold only values that the saved result reads.

</details>

**C. Decide**

A `Child` is not wrapped in `memo`. Should `Parent` use `useCallback` for `onHit` passed to it? Why or why not?

<details><summary>Answer</summary>

Not for this reason. Without `memo`, `Child` draws anyway, so the stable function does not save a draw.

</details>

## 7. Explain it back

Close this file. Explain `useMemo` and `useCallback` to a new junior in four parts: problem, how it works, tradeoff, and your example.

### My explanation

useMemo and useCallback keep a value or a function the same between draws. Only the value or function is kept, not the component.

They work by setting a value with a dependency list. For example `useMemo(() => [1, 2, 3], [num])` rebuilds the list only when `num` changes.

The tradeoff: you should know when they help. Heavy use can cost performance, so use them only when the value is costly or a memo child needs stable props.

Example in ZWS: I use a memo component for the product list, so it does not redraw on every API call. It only redraws when its props change.

### Coach feedback

**Verdict: learning. The tradeoff and the example are close. Two claims are wrong, and the mechanism is vague.**

- **Problem: partly.** "Not redraw the component and function" is wrong. `useMemo` and `useCallback` do not stop the component from running. They keep the value or function the same. The real problem: a memo child redraws when it gets new objects, and a costly value gets rebuilt.
- **Mechanism: partly.** The example `useMemo(() => [1, 2, 3], [num])` is written right, but the explanation "will redraw value every time num changes" is vague. The value is rebuilt when `num` changes, not redrawn. Also `num` is not used in the list, so it should not be in the dependency list.
- **Tradeoff: pass.** "Heavy use can impact performance, so know when" is the right tradeoff. Name the cost: React stores and compares the old values on each draw.
- **Example: partly.** "Memo for the list so it does not redraw when props change" describes `memo` on a component, not `useMemo`. Also the list only skips a draw when the product objects stay the same between fetches.
- **Clarity: pass.** Plain and short.

**Better version, in your words:**

`useMemo` keeps a value between draws, and `useCallback` keeps a function between draws. They do not stop the component from running. A `memo` child only skips a draw when its props are the same objects as last time, so these hooks help there. The cost is small, but using them everywhere adds work, so use them when the value is costly or a memo child needs stable props. In ZWS, the product list is a `memo` component. It saves work only when the product objects stay the same between fetches.

### Gaps (also in review list)

- `useMemo` does not stop a component from running.
- A dependency list must hold only the values the saved result reads.

## 8. Review questions (day 1, 3, 7, 21)

1. Does `useMemo` stop the component from running again? What does it stop?
2. `const list = useMemo(() => [1, 2, 3], [num])`. Is `num` needed? Why?
3. A `memo` child gets a new array on each draw. Does it skip the draw? Why?
4. When should you not use `useCallback`?

<details><summary>Answers</summary>

1. No. The component still runs. It stops rebuilding the value when the dependencies did not change.
2. No. `list` does not read `num`, so `[]` is the right list.
3. No. A new array is a new object, so the props are not the same, and the child draws.
4. When the function goes only to a plain component, or nothing needs a stable function.

</details>

## Connected lessons

- [useRef](07-useref.md) - a box that keeps a value without causing a redraw.
- [Rendering and reconciliation](03-rendering-and-reconciliation.md) - why a new object makes React draw the child again.
- [Performance](13-performance.md) - React.memo, profiling and code splitting in more depth (ready).
