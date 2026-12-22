# 09. Custom hooks

> **Subject:** React · **Lesson:** 09 · **Made:** 2026-12-22 · **Status:** learning
>
> **You will be able to:** write a custom hook, explain that each call gets its own box, and say how two components can share one value.
>
> **Before this:** [useMemo and useCallback](08-usememo-and-usecallback.md) · **Next:** [Context](10-context.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars hold the longer explanation. About 10 minutes.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- A custom hook shares the logic. Each component that calls it gets its own state.
- Without a custom hook, you copy the same logic into each component.
- Call the hook at the top of the component, and use what it returns.
- A click changes only the box of the component that was clicked.
- To share one value, call the hook once above both components.
- A shared hook gives shared logic. A shared value needs one box above the components that read it.
<!-- quick-summary:end -->

## 1. The idea: a recipe, not a shared box

A custom hook is a function. Its name starts with `use`. It holds logic that two or more components need.

```mermaid
graph TB
    Code["useToggle code: written once"]
    Code -->|called by A| BoxA["Box for A: on"]
    Code -->|called by B| BoxB["Box for B: off"]
```

Notice: the code is shared. The state inside each call is not shared.

<details class="guess"><summary>🤔 Guess: if A and B both call `useToggle()`, and A is clicked, what does B show? Press to check.</summary>

B does not change. Each call makes its own `useState` box. Only the logic is shared.

</details>

> **Remember:** a custom hook shares the logic. Each component that calls it gets its own state.

<details class="more"><summary>📖 More detail: the rules</summary>

- The name starts with `use`. React and the linter use this name to check the rules.
- Call it at the top level of a component, not inside `if` or a loop.
- Inside a custom hook you can call other hooks, such as `useState` and `useEffect`.

</details>

## 2. The problem: the same logic copied everywhere

Without a custom hook, the same few lines go into every component that needs them.

```jsx
function ComponentA() {
  const [on, setOn] = useState(false);
  return <button onClick={() => setOn(!on)}>A: {on ? "on" : "off"}</button>;
}

function ComponentB() {
  const [on, setOn] = useState(false);
  return <button onClick={() => setOn(!on)}>B: {on ? "on" : "off"}</button>;
}
```

If the toggle needs a fix, you must edit both places.

> **Remember:** without a custom hook, you copy the same logic into each component.

## 3. The hook: write the logic once

Move the logic into one function. Return what the component needs.

```jsx
function useToggle() {
  const [on, setOn] = useState(false);
  function toggle() {
    setOn(!on);
  }
  return [on, toggle];
}

function ComponentA() {
  const [on, toggle] = useToggle();
  return <button onClick={toggle}>A: {on ? "on" : "off"}</button>;
}
```

`ComponentB` calls `useToggle()` the same way. Two calls, two boxes.

> **Remember:** call the hook at the top of the component, and use what it returns.

## 4. The trace: one click on A

| Step | What happens | Box A | Box B |
|---|---|---|---|
| 1 | Page draws. Both calls start with `false` | off | off |
| 2 | You click A. `toggle` runs `setOn(true)` on box A | on | off |
| 3 | React redraws only the parts whose box changed | on | off |
| 4 | B draws with its own box | on | off |

Check question: at step 2, which box changed?

<details class="more"><summary>📖 More detail: the closure of toggle</summary>

`toggle` uses `on` from the draw where it was made. It is a snapshot, like `count` in lesson 05. In one click, that is fine, because the click uses the value from the last draw.

</details>

> **Remember:** a click changes only the box of the component that was clicked.

## 5. The trade-off: when do two components need one value?

Separate boxes are good when each part works alone. A product card with its own "added" flag is one example.

But when two places must show the same value, the custom hook alone is not enough. Each call still makes its own box. There are two ways to share one value:

- **Call the hook once in a parent.** The parent passes the value and a function down as props.
- **Use Context.** This is lesson 10.

```jsx
function Parent() {
  const [on, toggle] = useToggle();
  return (
    <>
      <ComponentA on={on} onToggle={toggle} />
      <ComponentB on={on} />
    </>
  );
}
```

> **Remember:** to share one value, call the hook once above both components.

## 6. Where I used it: ZWS

In ZWS, a custom hook is used for the cart. The cart count is needed in the header and on the product cards. The hook is shared logic. The cart value must come from one place, so both places show the same number.

Check: this is only true if the cart count is held once, in a parent or a shared store, and not in a separate box on each card.

> **Remember:** a shared hook gives shared logic. A shared value needs one box above the components that read it.

## 6b. Watch and play

No video or visualizer link is checked for this lesson yet. The official page is in the React lessons map: [react.dev Learn](https://react.dev/learn). Open it and search for "custom hooks". Links for this lesson will be added after they are checked.

## 7. Practice

**A. Predict**

Two components call `useToggle()`. You click A twice. What does B show?

<details><summary>Answer</summary>

B shows "off". Each call has its own box. Two clicks on A change only box A. It goes on, then off.

</details>

**B. Fix the bug**

```jsx
function useToggle() {
  const [on, setOn] = useState(false);
  function toggle {
    setOn(!on);
  }
  return [on, toggle];
}
```

<details><summary>Answer</summary>

`function toggle` needs parentheses: `function toggle() {`.

</details>

**C. Write it yourself**

Write `useCounter()` that returns `[count, add]`. `add` adds 1. Use it in two components, then predict what the second one shows after the first one is clicked.

<details><summary>One possible answer</summary>

```jsx
function useCounter() {
  const [count, setCount] = useState(0);
  function add() {
    setCount(count + 1);
  }
  return [count, add];
}
```

The second component still shows 0. Each call has its own box.

</details>

## 8. Explain it back

Close this file. Explain custom hooks to a new junior in four parts: problem, how it works, trade-off, and your example.

### My explanation

Custom hook is a function that can share code logic with other components. It lives in its own box for each component.

The problem it solves is that components use the same logic.

How it works: you create a custom hook, like `function useClick() { ... return ... }`, and call it inside the component that needs it.

The trade-off: you need to know when this value is live, and whether it impacts other buttons when they call the action.

Example in ZWS: I created a custom hook to update the cart data, because the cart value is used in multiple places to check data.

### Coach feedback

**Verdict: learning. The problem is right. The mechanism, the trade-off and the example are partly right.**

- **Problem: pass.** "Components use the same logic" is the right problem. Say it as "the same logic is copied into each component".
- **Mechanism: partly.** "It lives in its own box" is right. Missing: the hook can call `useState` inside, the name must start with `use`, and you call it at the top of the component.
- **Tradeoff: partly.** "Need to know when the value is live" is vague. The sharp version: each call has its own box, so one click changes only that box. To share one value, call the hook once above both components, or use Context.
- **Example: partly.** A hook alone does not share the cart. If the header and the product cards read the same cart, the cart must be held in one place, like a parent. Otherwise each card gets its own box.
- **Clarity: pass.** Short and plain.

**Better version, in your words:**

A custom hook is a function that starts with `use`. It holds logic that components share, like a `useState` inside. Each component that calls it gets its own box, so a click changes only that box. If two places must show the same value, call the hook once in a parent and pass the value down. In ZWS, the cart hook shares the logic, but the cart count must come from one place so the header and the product cards show the same number.

### Gaps (also in review list)

- A custom hook shares logic, not state. Each call makes its own box.
- To share one value, call the hook once above the components that read it, or use Context.

## 9. Review questions (day 1, 3, 7, 21)

1. What is shared when two components call the same custom hook, and what is not?
2. Two components call `useToggle()`. Clicking A changes what in B?
3. How can two components show the same value from one hook?
4. Draw the picture from card 1 from memory.

<details><summary>Answers</summary>

1. The logic is shared. The state in each call is not.
2. Nothing. Each call has its own box.
3. Call the hook once in a parent and pass the value down, or use Context.
4. One code box, with two boxes that come from it.

</details>

## Connected lessons

- [useState](05-usestate.md) - the box that each hook call makes.
- [useRef](07-useref.md) - another box that keeps a value between draws.
- [Context](10-context.md) - sharing one value without passing props through every level.
