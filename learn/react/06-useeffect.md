# 06. useEffect

> **Subject:** React · **Lesson:** 06 · **Made:** 2026-12-18 · **Status:** learning
>
> **You will be able to:** say when an effect runs, why its dependency list matters, and why an old request can overwrite a new answer unless you guard it.
>
> **Before this:** [useState](05-usestate.md) · **Next:** [useRef](07-useref.md)
>
> **How to read it:** one card is one idea. Guess, then press the orange bar. The blue bars hold the longer explanation.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- `useEffect` runs a function after the screen is drawn, not during the draw.
- A fetch that depends on a value needs that value in the list, like `[categoryId]`.
- Answers can arrive out of order, so an old answer can overwrite a new one.
- The cleanup flag stops the old answer from being saved. The request still finishes.
- The response does not run the effect. The changed value does, and the response goes into state.
<!-- quick-summary:end -->

## 1. The idea: run something after the draw, only when needed

A component draws often. Some work should run only when one value changes, like loading a product list when the category changes.

```mermaid
graph LR
    A["Draw"] --> B["Screen updated"]
    B --> C{"Did categoryId change"}
    C -->|yes| D["Run the effect"]
    C -->|no| E["Skip the effect"]
```

Notice: the effect runs after the screen is updated. The draw itself is never skipped.

<details class="guess"><summary>🤔 Guess: `useEffect(() => { ... })` has no list at all. How often does the effect run? Press to check.</summary>

After every draw. A missing list means "check everything", so the effect runs on every draw.

</details>

> **Remember:** `useEffect` runs a function after the screen is drawn, not during the draw.

<details class="more"><summary>📖 More detail: the three forms</summary>

- **No list:** runs after every draw.
- **Empty list `[]`:** runs once, after the first draw.
- **Values in the list, like `[categoryId]`:** runs after a draw where one of those values changed.

React compares each value with the value from the last draw, using `Object.is`. If all are the same, the effect is skipped.

</details>

## 2. The example: a product list that follows the category

```jsx
function ProductList({ categoryId }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts(categoryId).then(setProducts);
  }, [categoryId]);

  return (
    <ul>
      {products.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}
```

Walk through it:

| Step | What happens |
|---|---|
| 1 | First draw with `categoryId` 1. `products` is `[]`. |
| 2 | The effect runs and starts the request for category 1. |
| 3 | The answer comes back. `setProducts` saves it and React draws again. |
| 4 | The user picks category 2. `categoryId` changed, so the effect runs again. |

> **Remember:** a fetch that depends on a value needs that value in the list, like `[categoryId]`.

## 3. The problem: an old answer can win

Suppose the user clicks category A, then category B. Both requests start right away. If A's answer arrives last, `setProducts` saves A, and the screen shows the wrong category.

```mermaid
sequenceDiagram
    participant E as Effect
    participant S as Server
    E->>S: request A
    E->>S: request B
    S-->>E: answer B arrives, saved
    S-->>E: answer A arrives, saved too late
    Note over E: screen shows A while B was picked
```

<details class="guess"><summary>🤔 Guess: do the two requests wait for each other? Press to check.</summary>

No. Both start right away. Nothing waits, and nothing is rejected. The order of the answers decides what the screen shows.

</details>

> **Remember:** answers can arrive out of order, so an old answer can overwrite a new one.

<details class="more"><summary>📖 More detail: the cleanup flag</summary>

The effect can return a cleanup function. React runs it before the next effect. Use it to turn off the old answer:

```jsx
useEffect(() => {
  let ignore = false;
  fetchProducts(categoryId).then((data) => {
    if (!ignore) setProducts(data);
  });
  return () => {
    ignore = true;
  };
}, [categoryId]);
```

When the user picks B, the cleanup for A sets `ignore` to true. A's answer still arrives, but it is dropped.

</details>

> **Remember:** the cleanup flag stops the old answer from being saved. The request still finishes.

## 4. The tradeoff: the dependency list

- **Miss a value:** the effect uses an old value. The screen shows the wrong data and no error appears.
- **Add too many values:** the effect runs more often than needed, and the server gets extra requests.
- **Cost of running it:** every run is a new request, so use the list to match what the effect really reads.

## 5. Where I used it: ZWS

In ZWS, the product and order screens use `useEffect` to fetch data when a value changes, then set the result into state. The response does not run the effect by itself. A changed value does.

> **Remember:** the response does not run the effect. The changed value does, and the response goes into state.

## 6. Practice

Here is a product list with a bug:

```jsx
useEffect(() => {
  fetchProducts(categoryId).then(setProducts);
}, []);
```

Fix the list so the products update when `categoryId` changes. Then add the cleanup flag so an old answer cannot overwrite a new one.

<details><summary>Answer</summary>

```jsx
useEffect(() => {
  let ignore = false;
  fetchProducts(categoryId).then((data) => {
    if (!ignore) setProducts(data);
  });
  return () => {
    ignore = true;
  };
}, [categoryId]);
```

</details>

## 7. Explain it back

Close this file. Explain `useEffect` to a new junior in 4 parts: problem, how it works, tradeoff (the list, and the race), and your example. Then write your version below and ask the explain-coach agent to review it.

### My explanation

useEffect is a hook from React. It has a function, like a callback, that runs when a condition or a changed value says it should.

The problem it solves: I want to run something, but not on every render, only on a specific render.

```jsx
useEffect(() => {
  setData(something);
}, [categoryId]);
```

It is imported from react. I put what to run inside the scope, and I add the dependency list as the condition for when to run it.

The tradeoff is in the dependencies. It runs every time a value in the dependency list changes. If there are race conditions, it gets the latest one where the first one finishes.

Example in ZWS: in the order and product screens, I used useEffect to decide when to fetch data, based on a dependency value, and then set the value.

### Coach feedback

<the explain-coach agent writes here>

## 8. Review questions (day 1, 3, 7, 21)

1. When does an effect run, relative to the draw?
2. What does an empty list `[]` do?
3. The user clicks category A, then B. A's answer arrives last. What goes wrong, and how do you stop it?
4. What happens if you leave `categoryId` out of the list?

<details><summary>Answers</summary>

1. After the screen is drawn, not during the draw.
2. It runs once, after the first draw.
3. A's answer overwrites B on the screen. A cleanup flag (`ignore`) set by the cleanup drops A's late answer.
4. The effect uses an old `categoryId` and shows the wrong products, with no error.

</details>

## Connected lessons

- [useState](05-usestate.md) - the setter the effect calls when the answer arrives.
- [Rendering and reconciliation](03-rendering-and-reconciliation.md) - what the draw does before the effect runs.
- [Data fetching](11-data-fetching.md) - loading, errors and race conditions in more depth (planned).
