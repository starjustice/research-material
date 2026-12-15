# 02. Props and state

> **Subject:** React · **Lesson:** 02 · **Made:** 2026-12-01 · **Status:** ready
>
> **You will be able to:** say how data moves between components (props go down, callbacks go up), decide which component should own a piece of state, and spot state that should be calculated instead.
>
> **Before this:** [Components and JSX](01-components-and-jsx.md) · **Next:** [Rendering and reconciliation](03-rendering-and-reconciliation.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. Every code result was run on React 19.3.1. About 25 minutes for the cards.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- Data goes down as props. Events go up as function calls.
- Props are inputs. A child reads them and never changes them. Different props? The parent sends new ones.
- State is memory a component owns. A normal variable is forgotten on the next draw, and changing it does not redraw the screen.
- A child cannot change the parent's data. It calls a function the parent gave it (a callback).
- When two components need the same data, move the state up to their closest common parent. Pass the value down and the callback down.
- Put state in the closest common parent of everything that uses it. Start low. Move up only when a second component needs it.
- If you can calculate it from props or state, do not store it. Calculate it while drawing.
- Copying a prop into state freezes the first value. Use the prop directly.
<!-- quick-summary:end -->

## 1. The idea: a manager and a worker

A manager gives a worker a printed sheet. The worker can read the sheet but cannot rewrite it. The worker has a phone to call the manager. When the manager changes something, a new sheet is printed.

```mermaid
graph TB
    P["Cart: owns the number qty"] -->|props go down| A["Picker"]
    P -->|props go down| T["Total"]
    A -->|callback goes up| P
```

Notice: a React app is a tree of boxes. The numbers move down. The requests to change them move up. The analogy stops here: a worker could cross out the sheet, but React does not let a child change its props.

<details class="guess"><summary>🤔 Guess: the Picker wants a different number. Who has to change it? Press to check.</summary>

The **parent**, Cart. The Picker can only ask. Then Cart changes its own number and sends new props down.

</details>

> **Remember:** data goes down as props. Events go up as function calls.

<details class="more"><summary>📖 More detail: the words you will hear</summary>

- **Props:** the values a parent hands to a child. Short for properties.
- **State:** a value a component keeps for itself between draws (card 3).
- **Callback:** a function that the parent hands down, so the child can call it (card 4).
- **One-way data flow:** the interview name for this picture. Some people say "data down, actions up".

A **render** means React runs your component function and draws what it returns. [Lesson 03](03-rendering-and-reconciliation.md) is all about it.

</details>

## 2. Props: a sheet you can read, not write

A component is a function. Props are its argument. React puts all the values into one object.

```jsx
function Price({ cents }) {
  return <p>${(cents / 100).toFixed(2)}</p>;
}
// <Price cents={1250} /> shows $12.50
```

| What you write | What React calls |
|---|---|
| `<Price cents={1250} />` | `Price({ cents: 1250 })` |

<details class="guess"><summary>🤔 Guess: what happens if Price runs <code>props.cents = 0</code>? Press to check.</summary>

In development, React stops with an error: `Cannot assign to read only property 'cents'`. And even without the error, the parent would not know about the change. The screen and the parent would disagree.

</details>

> **Remember:** props are inputs. A child reads them and never changes them. Different props? The parent sends new ones.

<details class="more"><summary>📖 More detail: props do change, just not from inside</summary>

Props are not frozen for life. The parent can send new props every time it draws. The React docs call them "read-only snapshots in time: every render receives a new version of props". The child never changes them. It only receives new ones.

- **Default value:** `function Avatar({ size = 100 })`. It is used only when the prop is missing or `undefined`. It is not used for `null` or `0`.
- **`children`:** whatever you put between the tags arrives as the prop `children`.
- **`ref` in React 19:** a function component can now read `ref` as a normal prop. New code does not need `forwardRef`. The React 19 post says `forwardRef` will be deprecated in a later version.
- **Server Components:** props that cross from server to browser must be serializable ([lesson 16](16-server-and-client-components.md)).

The error above comes from React freezing props in development. I saw it on React 19.3.1. Do not rely on a production build to warn you.

</details>

## 3. State: memory a component owns

A function forgets its local variables when it ends. A component is drawn again and again, so it needs a notebook that React keeps for it. That notebook is state.

```jsx
function Counter() {
  let n = 0;
  return (
    <button onClick={() => { n = n + 1; }}>
      {n}
    </button>
  );
}
```

Click twice. The button still shows `0`. Now the same button with state:

```jsx
function Counter() {
  const [n, setN] = useState(0);
  return (
    <button onClick={() => setN(n + 1)}>
      {n}
    </button>
  );
}
```

Click twice and it shows `2`.

```mermaid
graph TB
    P["Page"] --> A["Counter A: notebook n = 2"]
    P --> B["Counter B: notebook n = 1"]
```

Notice: each copy has its own notebook. Click A twice and B once, and the screen shows `2` and `1`.

| | Props | State |
|---|---|---|
| Who owns it | the parent | this component |
| Can this component change it | no | yes, with the setter |

State is private. The parent cannot read the notebook of its child.

<details class="guess"><summary>🤔 Guess: why does the first Counter stay at 0 even though <code>n</code> goes up? Press to check.</summary>

Two reasons. First, React calls the function again from the top, so `let n = 0` makes a new `0`. Second, changing a normal variable does not tell React to draw again. The setter does both jobs: it keeps the value and asks for a new draw.

</details>

> **Remember:** state is memory a component owns. A normal variable is forgotten on the next draw, and changing it does not redraw the screen.

<details class="more"><summary>📖 More detail: private state, and what comes later</summary>

State belongs to one copy of a component on the screen, not to the function. The parent cannot read it or change it. The React docs say state is "fully private to the component declaring it".

How `useState` works inside (batching, why a value is a snapshot, the functional update) is [lesson 05](05-usestate.md). For now, only this: the setter changes the value and asks for a new draw.

</details>

## 4. Events go up: callback props

A child cannot reach into its parent. So the parent hands down a function. The child calls it, and the parent does the change.

```mermaid
sequenceDiagram
    participant U as User
    participant C as Picker
    participant P as Cart
    U->>C: clicks Add one
    C->>P: calls onChange 2
    P->>P: saves qty = 2
    P-->>C: new props qty = 2
```

```jsx
function Picker({ qty, onChange }) {
  return (
    <button onClick={() => onChange(qty + 1)}>
      {qty}
    </button>
  );
}
// the parent writes:
// <Picker qty={qty} onChange={setQty} />
```

The button shows `1`. After one click it shows `2`, after two clicks `3`.

<details class="guess"><summary>🤔 Guess: when Picker calls <code>onChange(2)</code>, whose number changes? Press to check.</summary>

Cart's. `onChange` is Cart's `setQty`. Picker has no power over `qty`. It only asks.

</details>

> **Remember:** a child cannot change the parent's data. It calls a function the parent gave it (a callback).

<details class="more"><summary>📖 More detail: naming, and passing a function without calling it</summary>

- **Naming:** a prop that holds an event function starts with `on`: `onChange`, `onSave`, `onAddToCart`. Name it after what happened in your app, not after the button.
- **Pass it, do not call it.** `onClick={handleClick}` is right. `onClick={handleClick()}` runs the function while drawing, before any click.
- **A wrapper:** `onClick={() => onChange(qty + 1)}` is a new small function that calls the real one when the click comes.

The full trace of one click is in the next card.

</details>

## 5. Lifting state up

New need: a `Total` next to the Picker must show the same number. State is private. If Picker keeps `qty` for itself, Total cannot see it.

```mermaid
graph TB
    S["Cart"] --> A["Picker: keeps qty = 2"]
    S --> B["Total: cannot see it"]
```

The fix: move `qty` up into Cart, their closest common parent. Cart passes it down to both.

```mermaid
graph TB
    S["Cart: owns qty = 2"] -->|qty| A["Picker"]
    S -->|qty| B["Total"]
    A -->|onChange| S
```

```jsx
function Cart() {
  const [qty, setQty] = useState(1);
  return (
    <>
      <Picker qty={qty} onChange={setQty} />
      <Total qty={qty} />
    </>
  );
}
function Total({ qty }) {
  return <p>Total: ${qty * 5}</p>;
}
```

Start: `Total: $5`. After one click: `Total: $10`.

<details class="guess"><summary>🤔 Guess: only Picker was clicked. Why does Total change too? Press to check.</summary>

Cart's state changed, so React runs Cart again. Cart sends the new `qty = 2` to **both** children. Total never talked to Picker. They only share a parent.

</details>

> **Remember:** when two components need the same data, move the state up to their closest common parent. Pass the value down and the callback down.

<details class="more"><summary>📖 More detail: step by step, one click from start to end</summary>

Cart gives Total a price of 5 for each item. These are the exact steps.

| Step | What happens | Cart state | Picker props | Screen |
|---|---|---|---|---|
| 1 | React runs Cart. Cart gives props to both children. Total works out 1 × 5 and does not save it | qty = 1 | qty = 1, onChange | Qty 1, Total $5 |
| 2 | The user clicks. Picker's handler runs `onChange(2)` | qty = 1 | qty = 1 | same |
| 3 | `onChange` is `setQty`. Picker asks Cart for 2. Picker's own props did not change | asked: 2 | qty = 1 | same |
| 4 | React runs Cart again | qty = 2 | qty = 1 | same |
| 5 | New props go down. Total works out 2 × 5 | qty = 2 | qty = 2 | Qty 2, Total $10 |

**Step through it yourself:** [Data down, events up stepper](visuals/02-data-down-events-up.html). Press Next and watch each box change. A second button shows the bug from card 8.

The React docs name three steps for lifting: remove the state from the children, pass hardcoded values from the parent to check it works, then add the state to the parent. They also use two words. A **controlled** component gets its important values from props. An **uncontrolled** one keeps them in its own state. Controlled is more flexible. Uncontrolled needs less setup.

</details>

## 6. Where should state live?

Ask three questions for each piece of state.

```mermaid
graph TB
    A["App"] --> H["Header"]
    A --> C["Cart: qty lives here"]
    C --> P["Picker uses qty"]
    C --> T["Total uses qty"]
```

1. Which components use this value?
2. Which is their closest common parent?
3. Put the state in that parent.

<details class="guess"><summary>🤔 Guess: the Header must now show a badge with qty. Where does qty move? Press to check.</summary>

To **App**. App is the closest common parent of Header and Cart. Cart then gets `qty` as a prop, like everyone else.

</details>

> **Remember:** put state in the closest common parent of everything that uses it. Start low. Move up only when a second component needs it.

<details class="more"><summary>📖 More detail: too low, too high, and what else exists</summary>

| Where | Problem |
|---|---|
| Too low (inside the child) | A sibling cannot see it. You copy it and the copies drift apart |
| Too high (always in App) | Many layers must pass it along, and one change draws a big part of the tree |

- **Passing through many layers** is called prop drilling. If it hurts, look at Context ([lesson 10](10-context.md)) or a state library ([lesson 12](12-state-management-choices.md)).
- **Data from the server** (a product list from GraphQL) is not state you own. A fetching tool keeps it ([lesson 11](11-data-fetching.md)).
- The docs rule: "for each unique piece of state, you will choose the component that owns it". That is a **single source of truth**.

</details>

## 7. Mistake: storing what you can calculate

You keep `qty` and also `total` in state. The click updates only `qty`.

```jsx
const [qty, setQty] = useState(1);
const [total, setTotal] = useState(5);
// the button does: setQty(qty + 1)
// Total is a copy. Nobody updated it.
```

After one click the screen says `Qty: 2` and `Total: $5`. The fix has no state at all:

```jsx
const [qty, setQty] = useState(1);
const total = qty * 5;
```

Now it says `Total: $10`.

<details class="guess"><summary>🤔 Guess: why did the first version break? Press to check.</summary>

`total` is a **derived** value: you can work it out from `qty`. When you also store it, you have two copies of one fact. Someone must keep both in step. One missed update and they disagree.

</details>

> **Remember:** if you can calculate it from props or state, do not store it. Calculate it while drawing.

<details class="more"><summary>📖 More detail: more ways to store too much</summary>

The React docs ("Choosing the State Structure") give these rules:

- **Do not store derived values.** A filtered list, a count, a full name: calculate them during the draw.
- **Store an id, not a copy.** Keep `selectedId`, then find the item in the list. A stored copy goes out of date after an edit.
- **Do not use an Effect to copy values.** An Effect that calls `setTotal(qty * 5)` draws once with a stale value, then again. The docs say to calculate during rendering instead ([lesson 06](06-useeffect.md) says more).
- **Replace flags that can clash.** Use one `status` (`'typing'`, `'sending'`, `'sent'`) instead of `isSending` and `isSent`.

Calculating is cheap in most cases. For a slow calculation, measure first, then see [lesson 08](08-usememo-and-usecallback.md).

</details>

## 8. Mistake: copying a prop into state

A child wants "its own" value, so it copies the prop into state.

```jsx
function Total({ qty }) {
  const [shown] = useState(qty);
  return <p>Shown: {shown}</p>;
}
```

The parent sends `qty = 1`, then clicks to `qty = 2`. The child still shows `Shown: 1`.

<details class="guess"><summary>🤔 Guess: the prop changed to 2. Why does the child still say 1? Press to check.</summary>

`useState(qty)` uses its starting value **once**, on the first draw. After that, React keeps the notebook value and ignores the new prop. The fix is `<p>Shown: {qty}</p>`.

</details>

> **Remember:** copying a prop into state freezes the first value. Use the prop directly.

<details class="more"><summary>📖 More detail: when a copy is on purpose</summary>

The docs: "Don't put props into state unless you specifically want to prevent updates."

If you really want only a starting value (a form that begins with a saved name), say so in the name: `initialQty`. Then nobody expects it to follow the parent.

To throw away the child's state when its identity changes (a new user on a profile page), give it a `key`. See [lesson 04](04-lists-and-keys.md).

The stepper has a button for this bug: [Data down, events up](visuals/02-data-down-events-up.html), mode "Bug".

</details>

## 9. Why it matters and what it costs

Interview words: *one-way data flow*, *lifting state up*, *single source of truth*, *controlled component*, *derived state*.

- **Without it:** two components each keep their own copy. The copies drift apart. A child that changes shared data hides who did it.
- **With it:** one owner for each fact, and one direction. To find who changes a value, look up the tree.
- **The cost:** values and callbacks pass through every layer between owner and user. The owner draws again, and so do its children (lesson 03).

## 10. Watch and play

Links checked on 2026-12-01. Each page was opened and its content confirmed. No video is listed: the tool that checks links could not open video sites in this session, and I do not list a link I could not open.

- **Play with it:** [Data down, events up stepper](visuals/02-data-down-events-up.html) in this folder. Predict first, then press Next. Then try the Bug button.
- **Play with it:** [Tutorial: Tic-Tac-Toe](https://react.dev/learn/tutorial-tic-tac-toe). Edit the code in the page. The "Lifting state up" part builds exactly cards 4 and 5.
- **Read:** [Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component). Cards 2 and 4, with live examples.
- **Read:** [Sharing State Between Components](https://react.dev/learn/sharing-state-between-components). The Accordion example for card 5.
- **Read:** [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure). The five rules behind card 7.
- **Read:** [Thinking in React](https://react.dev/learn/thinking-in-react). Step 4 is card 6. Step 5 is card 4.
- **Try:** [React Developer Tools](https://react.dev/learn/react-developer-tools). Install the browser extension, open any React site, and look at the props and state of a box in the Components panel.

## 11. Practice

**A. Predict the output** (write your answer before opening)

```jsx
function Badge({ count }) {
  let shown = count;
  return (
    <button onClick={() => { shown = shown + 1; }}>
      {shown}
    </button>
  );
}
// <Badge count={3} />, the user clicks twice
```

<details><summary>Answer</summary>

The button still shows `3`. `shown` is a normal variable. It is forgotten on the next draw, and changing it never asks React to draw. It needs state (card 3).

</details>

**B. Fix the bug.** The user types `ap`. The list is `["apple", "banana", "apricot"]`. The screen says `3 found`, and it should say `2 found`.

```jsx
function Search({ items }) {
  const [text, setText] = useState("");
  const [matches, setMatches] = useState(items);
  return (
    <>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <p>{matches.length} found</p>
    </>
  );
}
```

<details><summary>Answer</summary>

`matches` is a derived value stored in state, and nothing updates it. Delete it and calculate it (card 7):

```jsx
const [text, setText] = useState("");
const matches = items.filter((i) => i.includes(text));
```

Now typing `ap` shows `2 found`.

</details>

**C. Write it yourself.** Open [`practice/02-props-and-state.js`](practice/02-props-and-state.js). It is a tiny model with no React: a parent (`createCart`) owns the state, a child (`createPicker`) only reads props and calls a callback, and the total is calculated. Fill in the three TODO functions, then run:

```
node --test learn/react/practice/02-props-and-state.test.js
```

<details><summary>One possible answer</summary>

```js
function totalFor(qty, price) {
  return qty * price;
}

function createPicker(props) {
  return {
    qty: props.qty,
    increment() {
      props.onChange(props.qty + 1);
    },
    decrement() {
      if (props.qty > 1) props.onChange(props.qty - 1);
    },
  };
}

function createCart({ price }) {
  const state = { qty: 1 };
  const setQty = (next) => {
    state.qty = next;
  };
  return {
    getState: () => ({ ...state }),
    render() {
      return {
        picker: createPicker({
          qty: state.qty,
          onChange: setQty,
        }),
        total: totalFor(state.qty, price),
      };
    },
  };
}
```

All 10 tests pass with this. Notice: the old picker keeps its old `qty`. Only the next `render()` gives a new one.

</details>

## 12. Interview question

**Q:** "What is the difference between props and state? When do you lift state up?"

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** a UI has data that changes, and many components show it. If each component keeps its own copy, the copies drift apart.
2. **How it works:** props are inputs from the parent, and the child only reads them. State is memory the component owns, and it can change it. Data goes down as props. A child asks for a change by calling a callback prop, and the owner changes its state. When two components need the same value, I lift the state to their closest common parent and pass the value and the callback down. I also do not store anything I can calculate from props or state.
3. **Tradeoff:** lifting costs props passing through layers, and the owner draws its children again. If it hurts, I use Context or a state library. If I lift too early, I make the parent heavy for nothing, so I start low.
4. **My example:** *This is an idea, not a fact. Replace it with a real story from DBO, ZWS or Skyworx.* In a commerce screen like the ones in DBO or ZWS, a quantity picker and an order total both need the quantity. I would keep `quantity` in the screen component, send it down to both, and calculate the total instead of storing it.

</details>

## 13. Explain it back

Close this file. Explain props and state out loud like to a new junior, in 4 parts (problem, how, tradeoff, my example). Say which way data moves, and who changes it. Then write your best version below and run `/explain-check props and state` or ask the `explain-coach` agent to review it.

### My explanation

Props pass a value from a parent to a child, for example `<Card title="hello" />`. I use props when a value is shared by several components. The tradeoff is prop drilling: passing through too many layers makes code hard to test and debug, so I keep the depth small. State is a value that React keeps between draws. `const [n, setN] = useState(0)` gives me the value and a setter. Calling the setter saves the new value and redraws the component. A child cannot change the parent's data, so it calls a callback prop, and the parent calls its own setter. Example: a dashboard fetches data once, then passes it as props to the news, product and other parts, so no part fetches again.

### Coach feedback

Second try: pass on props, on the callback idea, and on the dashboard example (one fetch, props to many parts). Pass on the state mechanism (value and setter, the setter redraws). Gap: the tradeoff for state is vague. A setter redraws the component that owns the state and its children, not the whole app, so the real tradeoff is where the state lives, low and close to the parts that use it. Earlier note: a "dashboard" example is good, but name a real screen from DBO or ZWS when you can.

## 14. Review questions (day 1, 3, 7, 21)

1. A child needs to change a number the parent owns. What does the child do?
2. Why does a normal variable not work for a counter, and what does state add?
3. Two siblings need the same value. Where does the state go, and what do you pass down?
4. Draw the picture from card 1 from memory.

<details><summary>Answers</summary>

1. It calls a callback prop that the parent passed down. The parent changes its own state and sends new props.
2. The variable is forgotten on each draw, and changing it does not ask React to draw again. State is kept by React, and the setter asks for a new draw.
3. In their closest common parent. Pass down the value and a callback to ask for changes.
4. Cart on top with `qty`. Arrows labelled props go down to Picker and Total. One arrow labelled callback goes up from Picker to Cart.

</details>

## 15. Go deeper (optional)

None of this is needed for the cards above.

<details><summary>More reading</summary>

- **Read:** [Responding to Events](https://react.dev/learn/responding-to-events). Passing event handlers as props, the `on` naming rule, and passing a function versus calling it.
- **Read:** [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect). The `fullName` example: do not use an Effect to calculate a value from state.
- **Read:** [React 19 release post](https://react.dev/blog/2024/12/05/react-19) (2024-12-05). The "ref as a prop" part.

</details>

<details><summary>Why the props are frozen only in development</summary>

In development, React freezes the props object, so writing to it throws an error in strict mode code (modules are strict). In a production build the object is not frozen, and the write would be silent. Both are wrong. The rule "never change props" is for you to keep, not for React to enforce everywhere.

</details>

## Connected lessons

- [01. Components and JSX](01-components-and-jsx.md) - a component is a function, and props are its argument.
- [03. Rendering and reconciliation](03-rendering-and-reconciliation.md) - what happens when state changes: which components run again.
- [04. Lists and keys](04-lists-and-keys.md) - a key decides whether a child keeps its state.
- [05. useState](05-usestate.md) - how state works inside.
- [10. Context](10-context.md) - when passing props through many layers hurts.
- [16. Server and Client Components](16-server-and-client-components.md) - which props can cross from server to browser.
