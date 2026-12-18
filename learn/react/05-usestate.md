# 05. useState

> **Subject:** React · **Lesson:** 05 · **Made:** 2026-12-18 · **Status:** learning
>
> **You will be able to:** say what `useState` keeps between draws, why the setter does not change `n` right away, and why two `setN(n + 1)` calls add only 1.
>
> **Before this:** [Lists and keys](04-lists-and-keys.md) · **Next:** [useEffect](06-useeffect.md)
>
> **How to read it:** one card is one idea. Guess, then press the orange bar. The blue bars hold the longer explanation.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- `useState` gives a component a value that survives between draws, plus a setter to change it.
- Inside one draw, `n` never changes. The new value shows up on the next draw.
- Two `setN(n + 1)` calls in one click both see the same `n`, so they add only 1. The updater form sees the latest value.
- Store only what the screen needs to remember. Calculate everything else while drawing.
<!-- quick-summary:end -->

## 1. The idea: a note the screen reads

A plain variable forgets everything when the component draws again. The screen needs a value that stays. `useState` is a note that React keeps for the component.

```mermaid
graph LR
    A["Click"] -->|calls setN| B["React saves the new value"]
    B -->|asks for a new draw| C["Next draw reads the new value"]
    C --> D["Screen shows the new value"]
```

Notice: the click does not change `n` on the spot. It saves the value, then the next draw reads it.

<details class="guess"><summary>🤔 Guess: inside a click handler, you call `setN(5)` and then `console.log(n)`. What prints? Press to check.</summary>

It prints the old value, for example 0. `n` is a copy taken at the start of this draw. The 5 shows up on the next draw.

</details>

> **Remember:** `useState` gives a component a value that survives between draws, plus a setter to change it.

<details class="more"><summary>📖 More detail: the two parts</summary>

- **`n`** is the value for this draw. Read it in the JSX and in event handlers.
- **`setN`** is the setter. It saves a new value and asks React to draw the component again.
- **`0`** is the starting value, used only on the first draw.

Words you will hear: **state** is the saved value, **setter** is the function that changes it.

</details>

## 2. The trace: one click on a counter

```jsx
function Counter() {
  const [n, setN] = useState(0);

  function addTwice() {
    setN(n + 1);
    setN(n + 1);
  }

  return <button onClick={addTwice}>{n}</button>;
}
```

| Step | What happens | `n` in this draw | Saved for the next draw |
|---|---|---|---|
| 1 | First draw | 0 | nothing yet |
| 2 | Click: `setN(0 + 1)` | 0 | 1 |
| 3 | Click: `setN(0 + 1)` again | 0 | 1 (same value) |
| 4 | Next draw | 1 | 1 |

The button shows **1**. Both calls read the same `n`, which is 0.

> **Remember:** inside one draw, `n` never changes. The new value shows up on the next draw.

<details class="more"><summary>📖 More detail: the updater form</summary>

Pass a function to the setter. React gives it the latest queued value:

```jsx
function addTwice() {
  setN((prev) => prev + 1);
  setN((prev) => prev + 1);
}
```

Step by step: the first call gets 0 and asks for 1. The second call gets 1 and asks for 2. The button shows **2**.

</details>

## 3. The mistake: two calls, one stale copy

<details class="guess"><summary>🤔 Guess: `setN(n + 1)` is called twice. Is the result 1 or 2? Press to check.</summary>

**1.** Both calls use the same `n` from this draw, which is 0. Both ask for 1.

</details>

> **Remember:** two `setN(n + 1)` calls in one click both see the same `n`, so they add only 1. The updater form sees the latest value.

## 4. Why it exists, and what it costs

- **Without state:** a `let` inside the component starts again at its first value on every draw. The screen could never count up.
- **With state:** React keeps the value between draws. The screen reads it on each draw.
- **The cost:** each setter call asks React to draw that component again, and the children under it draw again too. Keep state as low in the tree as you can.

## 5. Where I used it: ZWS cart

In ZWS, the cart holds the products in the order. A click on Add saves the new list with the setter. The next draw shows the new list.

```jsx
const [items, setItems] = useState([]);

function addProduct(product) {
  setItems([...items, product]);
}
```

The item count is not stored. It is calculated on each draw from `items.length`, so it can never be out of step with the list.

> **Remember:** store only what the screen needs to remember. Calculate everything else while drawing.

## 6. Practice

Add a button to `Cart` that removes the last product. Use the setter with the list, and show the count with `items.length` in the JSX. Then answer: after one click, what does `console.log(items.length)` print in the same handler?

<details><summary>Answer</summary>

Use `setItems(items.slice(0, -1))`. The count goes in the JSX as `{items.length}`. The log prints the old length, because `items` is still the copy from this draw.

</details>

## 7. Explain it back

Close this file. Explain `useState` to a new junior in 4 parts: problem, how it works, tradeoff, and your example. Then write your version below and ask the explain-coach agent to review it.

### My explanation

useState is state that is used in React. It saves a value that is used on the screen, as a condition or to show in the UI.

How it works: it contains a getter and a setter.

```jsx
const [n, setN] = useState(0);
```

If we call setN in one function, the value of n does not update automatically. The value changes only after React draws again. So I need to know that.

In real life I used state in ZWS to store the cart value in an order. It saves all the products in that order.

### Coach feedback

<the explain-coach agent writes here>

## 8. Review questions (day 1, 3, 7, 21)

1. What does `useState` keep between draws?
2. Inside one click handler, you call `setN(5)` and then read `n`. What do you get, and why?
3. Two `setN(n + 1)` calls in one click: what is the result?
4. What does a state change redraw, and what should you do about it?

<details><summary>Answers</summary>

1. A value that stays between draws, and a setter to change it.
2. The old value. `n` is the copy for this draw. The 5 shows on the next draw.
3. 1. Both calls use the same `n`. The updater form `setN((prev) => prev + 1)` gives 2.
4. The component and the children under it draw again. Keep state low in the tree.

</details>

## Connected lessons

- [Props and state](02-props-and-state.md) - first meeting with the setter and the callback.
- [Rendering and reconciliation](03-rendering-and-reconciliation.md) - what the next draw does.
- [Lists and keys](04-lists-and-keys.md) - each row keeps its own state, tied to its key.
