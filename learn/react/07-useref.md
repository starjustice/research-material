# 07. useRef

> **Subject:** React · **Lesson:** 07 · **Made:** 2026-12-21 · **Status:** learning
>
> **You will be able to:** explain what a ref keeps between draws, why changing it does not redraw, and when to pick a ref instead of state.
>
> **Before this:** [useEffect](06-useeffect.md) · **Next:** useMemo and useCallback (planned)
>
> **How to read it:** one card is one idea. Guess, then press the orange bar. The blue bars hold the longer explanation.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- A plain `let` starts again on every draw. A ref keeps its value between draws.
- A value in a plain `let` is lost when the component redraws.
- A ref is one box that React keeps for the component. Its `current` field is what you read and change.
- State for values the screen shows. Ref for values you keep but do not show.
- A ref is cheap because it does not redraw. That is also why the screen will not show it.
- In ZWS, the typed text is in state. The mapped data for the order is kept in a ref.
<!-- quick-summary:end -->

## 1. The idea: a box that survives redraws

A component runs again on every redraw. A plain `let` inside it starts again each time. A ref is a box that React keeps for the component, so the value inside it stays.

```mermaid
graph TB
    A["Draw 1: a box, current = 0"] -->|you set current to 5| B["Draw 2: the same box, current = 5"]
    B -->|a redraw does not touch the box| C["Draw 3: the same box, current = 5"]
```

Notice: the box is the same object in every draw. The number inside it is what you change.

<details class="guess"><summary>🤔 Guess: you change `current` in a click handler. Does React redraw the screen? Press to check.</summary>

No. Changing `ref.current` does not cause a redraw. Only a state setter (or a parent redraw) does.

</details>

> **Remember:** a plain `let` starts again on every draw. A ref keeps its value between draws.

<details class="more"><summary>📖 More detail: what useRef returns</summary>

`useRef(0)` returns an object like `{ current: 0 }`. React makes it once, then gives you the same object on every draw.

The official docs say: "A ref is a plain JavaScript object with a single property called `current`, which you can read or set." Source: [React docs, Referencing Values with Refs](https://react.dev/learn/referencing-values-with-refs), checked on 2026-12-21.

</details>

## 2. The problem: a plain let loses its value

Here is a timer. You want the stop button to know the timer id from the start button.

```jsx
function Timer() {
  let timerId = null;
  const [seconds, setSeconds] = useState(0);

  function start() {
    timerId = setInterval(() => setSeconds(s => s + 1), 1000);
  }

  function stop() {
    clearInterval(timerId);
  }

  return (
    <>
      <p>{seconds} seconds</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </>
  );
}
```

Each tick calls `setSeconds`, so the component redraws every second. Each redraw makes a new `let timerId = null`. When you press Stop, `timerId` is `null`, so `clearInterval(null)` does nothing. The timer keeps running.

```mermaid
graph TB
    A["Start: timerId = 42"] -->|tick, redraw| B["New draw: timerId = null"]
    B -->|press Stop| C["clearInterval null, timer keeps running"]
```

> **Remember:** a value in a plain `let` is lost when the component redraws.

## 3. The fix: keep the id in a ref

```jsx
import { useRef, useState } from "react";

function Timer() {
  const timerRef = useRef(null);
  const [seconds, setSeconds] = useState(0);

  function start() {
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
  }

  function stop() {
    clearInterval(timerRef.current);
  }

  return (
    <>
      <p>{seconds} seconds</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </>
  );
}
```

```mermaid
graph TB
    A["Draw 1: timerRef box, current = null"] -->|start: current = 42| B["Draw 2: same box, current = 42"]
    B -->|stop reads current 42| C["clearInterval stops the timer"]
```

The ref is the same box in every draw, so `stop` finds 42. The seconds still update, because `setSeconds` redraws the screen.

> **Remember:** a ref is one box that React keeps for the component. Its `current` field is what you read and change.

## 4. The rule: state for the screen, ref for the rest

Use **state** when the screen shows the value, or when a change should redraw.

Use a **ref** when you need to keep a value between draws but the screen does not show it.

Two cases:

- **Click counter shown on screen:** state. `setCount` redraws, and the button shows the new count.
- **Click counter in the console only:** ref. `count.current` goes up, the console shows it, and the screen does not redraw.

```jsx
function Clicker() {
  const click = useRef(0);

  function handleClick() {
    click.current = click.current + 1;
    console.log("clicks is", click.current);
  }

  return <button onClick={handleClick}>Clicked {click.current} times</button>;
}
```

The console prints 1, 2, 3. The button shows 0 after three clicks, because nothing redraws. If something redraws later, the button shows 3, because the box holds 3.

> **Remember:** state for values the screen shows. Ref for values you keep but do not show.

<details class="more"><summary>📖 More detail: do not read ref.current while drawing</summary>

Reading `ref.current` in the JSX is allowed, but the number on screen is only as new as the last redraw. If you change the ref and expect the screen to change, it will not. Put the value in state if the screen must follow it.

Changing a ref during the draw (not in an event or effect) is a bad habit. React may draw more than once, and the result becomes hard to predict.

</details>

## 5. The tradeoff: no redraw means no screen update

- **Gain:** a ref change is cheap. No redraw, no extra work.
- **Cost:** the screen does not know about the change. If the screen must show the value, use state.
- **Cost:** a ref does not reset on redraw, so it must be cleared yourself when you need a fresh start.

> **Remember:** a ref is cheap because it does not redraw. That is also why the screen will not show it.

## 6. Where I used it: ZWS

In ZWS, the form values before submit stay in state, so the inputs can show what the user types. The data used only at submit (the mapping before the order) is kept in a ref. Changing that data does not redraw the whole screen, and it is read only when the order is sent.

> **Remember:** in ZWS, the typed text is in state. The mapped data for the order is kept in a ref.

## 7. Practice

**A. Predict**

```jsx
const count = useRef(0);

function handleClick() {
  count.current = count.current + 1;
}
```

After 3 clicks, does the screen show 3? (Answer: no, nothing redraws. The value in the box is 3.)

**B. Fix the bug**

This code throws an error, and the button never shows up:

```jsx
const click = useRef(0);
return <button>Clicked {clicks.current} times</button>;
```

<details><summary>Answer</summary>

The variable is `click`, not `clicks`. Change it to `click.current`. The error is `ReferenceError: clicks is not defined`.

</details>

**C. Write it yourself**

Write a button that shows a number on screen with state, and also counts how many times the component has drawn with a ref. Use the ref count only in the console.

<details><summary>One possible answer</summary>

```jsx
const [count, setCount] = useState(0);
const draws = useRef(0);
draws.current = draws.current + 1;
console.log("draws", draws.current);

return <button onClick={() => setCount(count + 1)}>{count}</button>;
```

Writing to a ref during the draw is only for this learning exercise. In real code, do not do it.

</details>

## 8. Explain it back

Close this file. Explain `useRef` to a new junior in 4 parts: problem, how it works, tradeoff, and your example. Then write your version below and ask the explain-coach agent to review it.

### My explanation

useRef is a variable that stores data, and it does not reset every time the component redraws.

The problem I want to solve: I want to save a value, but I do not want a redraw, and I do not want the value to reset on every redraw.

It works by setting the const:

```jsx
const time = useRef(0);
function click() {
  time.current = time.current + 5;
}
```

It increments by 5 every time click is called on the time variable.

The tradeoff: the engineer must know when to use a ref, and not expect the screen to update when the ref changes.

Example in ZWS: I use useRef to prepare data before I submit an order. I only want to store it, and I do not want a redraw.

### Coach feedback

**Verdict: learning. Four parts are right, the mechanism and tradeoff are vague, and one wording is loose.**

- **Problem: pass.** "Save a value, but do not reset and do not redraw" is the exact problem. Good.
- **Mechanism: partly.** The sentence "it works by set the const" does not explain it. The const is the box, not the number. The number is in `.current`. Better: "The const holds a box. The box is the same every draw. I change `time.current`, and the box keeps the new number."
- **Tradeoff: partly.** "Know when to use a ref and not expect a render" points in the right direction, but it is vague. The real tradeoff: a ref change does not redraw, so it is cheap, but the screen does not show the change. If the screen must show it, use state.
- **Example: pass.** ZWS, data before submit, no redraw. The example matches the problem.
- **Clarity: partly.** "it kind variable" and "click call to time var" are unclear. Say "a box that React keeps" and "the click function changes `time.current`".

**Better version, in your words:**

useRef gives me a box that React keeps between redraws. The box is the same every time the component draws, so a value in it does not reset. I change the number with `ref.current`. Changing it does not redraw the screen, so it is cheap. The tradeoff: if the screen needs to show the value, use state instead. In ZWS, I keep the data I map before submit in a ref, because I do not want the screen to redraw while I store it.

### Gaps (also in review list)

- The mechanism: the const holds a box, and `.current` holds the number.
- The tradeoff: a ref does not redraw, so it does not show on screen.

## 9. Review questions (day 1, 3, 7, 21)

1. What does a plain `let` do when the component redraws? What does a ref do?
2. You change `ref.current` in a click handler. Does the screen redraw?
3. A value must show on screen when it changes. Do you use state or a ref? Why?
4. In the timer example, why does `stop` find the timer id when it is kept in a ref, but not when it is kept in a plain `let`?

<details><summary>Answers</summary>

1. A plain `let` starts again on every draw, so the value is lost. A ref is one box for the component, so its value stays.
2. No. Only a state setter (or a parent redraw) redraws the screen.
3. State. The screen must update when the value changes, and state causes that redraw.
4. A ref is the same box on every draw, so the id stays. A plain `let` is a new variable on each draw, so the id is `null` after a redraw.

</details>

## Connected lessons

- [useState](05-usestate.md) - the value that causes a redraw when it changes.
- [useEffect](06-useeffect.md) - the place to start or stop work, like a timer, after a draw.
- [Rendering and reconciliation](03-rendering-and-reconciliation.md) - what a redraw does to the component's values.
