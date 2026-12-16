# 03. Rendering and reconciliation

> **Subject:** React · **Lesson:** 03 · **Made:** 2026-12-01 · **Status:** ready
>
> **You will be able to:** say what happens between "I clicked" and "the page changed" (trigger, render, commit), say why a component runs again, and say when React keeps or loses its state.
>
> **Before this:** [Props and state](02-props-and-state.md) · **Next:** [Lists and keys](04-lists-and-keys.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. Checked on React 19 (every run used 19.3.1 from npm, on 2026-12-01). About 25 minutes for the cards.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- Every update has three steps: trigger, render, commit. Only commit changes the page.
- A render is React calling your function. It returns elements, a description. It does not touch the page.
- A component runs again when its own state changes or its parent runs. Same props does not stop it.
- React compares old and new elements at each spot. Same type: keep it and change what differs. Different type: throw it away and build new.
- State belongs to a spot in the tree and a component type. Same type at the same spot keeps state. A different type clears it.
- Never define a component inside another component. A new function each render is a new type, so the state is lost.
- A key is a name tag. React matches items by name, not by spot. Changing a key resets the state.
- Many functions can run in one update. Commit changes only what is different.
<!-- quick-summary:end -->

## 1. The idea: a blueprint and a builder

You want to change a house. First an architect draws a new blueprint. That is cheap, because it is only paper. Then a builder compares the new blueprint with the old one. The builder changes only the walls that are different. That is the slow, real work.

React works the same way after every update.

```mermaid
graph TB
    A["🔔 Trigger: something asks for an update"] --> B["📐 Render: React calls your functions"]
    B --> C["🔨 Commit: React changes the real page"]
```

Two words to learn here. **Render** means React calls your component function. **Commit** means React writes the changes into the real page (the DOM, the browser's live copy of the page).

Notice: the blueprint is only paper. The analogy stops here: React draws a whole new blueprint each time, not only the part that changed.

<details class="guess"><summary>🤔 Guess: during the render step, does React change the page? Press to check.</summary>

No. Render is only a calculation. React calls your functions and gets back a description of what the page should look like.

The page changes in the commit step, and only if something is different.

</details>

> **Remember:** every update has three steps: trigger, render, commit. Only commit changes the page.

<details class="more"><summary>📖 More detail: what starts each step</summary>

- **Trigger:** there are two reasons. The first render of the app (`root.render(...)`). Or a state change in a component, or in one of its parents.
- **Render:** React calls your component function. It calls the children too, down the tree, until it knows what the page should show.
- **Commit:** on the first render, React adds the page elements. On later renders, React applies only the changes found while rendering.
- The browser then paints the screen. That part belongs to the browser, not to React.

The official page ([Render and Commit](https://react.dev/learn/render-and-commit)) uses a restaurant: trigger is the order, render is the kitchen, commit is the plate on the table.

Interview words: *render phase*, *commit phase*, *re-render* (a render that is not the first one), *mount* (a component is built for the first time) and *unmount* (it is removed).

Since React 18, React can pause and restart the render step. Commit is done in one go. This is one reason render must have no side effects (card 2).

</details>

## 2. A render is a function call

Think of a component as a recipe. Calling it again gives you a new dish. The first dish is not changed.

```mermaid
graph TB
    A["Badge called with qty 0"] --> B["gives an element: span saying Cart 0"]
    C["Badge called with qty 1"] --> D["gives an element: span saying Cart 1"]
    B ~~~ C
```

An **element** is a small plain object that says what you want on screen. It has a type (a tag like `span`, or your own component) and its content.

```js
// A component is a function.
// It returns a plain object (an element).
function Badge({ qty }) {
  return { type: "span", text: "Cart: " + qty };
}

console.log(Badge({ qty: 0 }));
console.log(Badge({ qty: 1 }));
```

```text
{ type: 'span', text: 'Cart: 0' }
{ type: 'span', text: 'Cart: 1' }
```

Notice: calling the function twice gives two objects. The page was not touched. (This is a toy. Real elements have a few more fields.)

<details class="guess"><summary>🤔 Guess: you call Badge 10 times. How many times is the page touched? Press to check.</summary>

Zero. Each call only gives back a new object. Only the commit step can touch the page.

</details>

> **Remember:** a render is React calling your function. It returns elements, a description. It does not touch the page.

<details class="more"><summary>📖 More detail: real elements, and why render must be pure</summary>

In a real app you write JSX. It becomes a call to `createElement` ([lesson 01](01-components-and-jsx.md)).

```jsx
function Badge({ qty }) {
  return <span>Cart: {qty}</span>;
}
```

This is what React 19.3.1 gives back for `<span>Cart: {1}</span>` (shortened):

```text
{
  '$$typeof': Symbol(react.transitional.element),
  type: 'span',
  key: null,
  props: { children: [ 'Cart: ', 1 ] },
  ...
}
```

Because render only calculates, React asks you to keep it **pure**. The docs ([Keeping Components Pure](https://react.dev/learn/keeping-components-pure)) give two rules:

- **Same inputs, same output.** The same props and state must give the same elements.
- **It minds its own business.** It must not change anything that existed before the render started.

In development, Strict Mode calls each component twice to catch mistakes. It has no effect in production. If your component prints a log twice in development, this is why.

Each render also gets its own snapshot of state. Calling `setQty(qty + 1)` does not change `qty` in the render you are in. It asks for the next render ([State as a Snapshot](https://react.dev/learn/state-as-a-snapshot)). Lesson 05 goes deeper.

Interview words: *pure*, *side effect*, *Strict Mode*.

</details>

## 3. When does a component run again?

A component runs again for two reasons. Its own state changed. Or its parent ran.

```mermaid
graph TB
    A["ProductPage: its state changes"] --> B["Header: runs again"]
    A --> C["CartBadge: runs again"]
    A --> D["Footer: runs again"]
```

Notice: Header and Footer get no new props. They run anyway. React does not compare props before it calls a child.

Running a function is usually cheap. Most of the time this is fine.

<details class="guess"><summary>🤔 Guess: Footer takes no props and never changes. ProductPage's state changes. Does the Footer function run? Press to check.</summary>

Yes. Its parent ran, so it runs too. In a real React 19.3.1 test, one click ran ProductPage, Header, CartBadge and Footer once each.

</details>

> **Remember:** a component runs again when its own state changes or its parent runs. Same props does not stop it.

<details class="more"><summary>📖 More detail: what does and does not make it run</summary>

| What happens | Does the component run again? |
|---|---|
| Its own state is set to a new value | Yes |
| Its own state is set to the same value | Usually no. React skips it (`Object.is`) |
| Its parent runs | Yes, even with the same props |
| A context value it reads changes | Yes ([lesson 10](10-context.md)) |
| A normal variable outside React changes | No. React does not know |
| The parent runs, but the child is wrapped in `memo` and its props are the same | No ([lesson 08](08-usememo-and-usecallback.md)) |

The docs for `memo` say it plainly: "React normally re-renders a component whenever its parent re-renders" ([memo](https://react.dev/reference/react/memo)). The `useState` page says that on the same value React skips the component and its children, but may still call the component once first ([useState](https://react.dev/reference/react/useState)).

**The React Compiler** (stable 1.0 since 2025-10-07) is a build tool that adds this skipping for you. It is turned on per project ([React Compiler 1.0](https://react.dev/blog/2025/10/07/react-compiler-1)). It does not change the rules of this lesson. You still need them to explain why something runs.

A good answer to "why does my component re-render?" starts with the two reasons, and then asks which one it is.

</details>

## 4. The compare step: old elements against new

Render gives React a new list of elements. React also kept the list from last time. Rewriting the whole page would be slow, and it would wipe the text you typed. So React compares the two lists, spot by spot.

```mermaid
graph TB
    A["Same spot: old element and new element"] --> B{"Same type?"}
    B -->|yes| C["Keep it. Change only what differs"]
    B -->|no| D["Throw the old one away. Build a new one"]
    C --> E["Then compare its children"]
```

The type is the tag name (`div`, `p`) or your component name (`Form`). This compare has a name: **reconciliation**. Many people call it "the virtual DOM diff".

| Old | New | React does |
|---|---|---|
| `<span>Cart: 0</span>` | `<span>Cart: 1</span>` | same type: change the text only |
| `<h1>Shop</h1>` | `<h1>Shop</h1>` | same: nothing |
| `<Form />` | `<p>Read only</p>` | different type: throw away Form, build p |

Notice: when the type is different, React does not look inside the old element at all.

<details class="guess"><summary>🤔 Guess: old is a div that holds a Form. New is a section that holds the same Form. Is the Form's state kept? Press to check.</summary>

No. The div and the section are different types. React throws away everything under the old div, including the Form and its state. This was checked in React 19.3.1.

</details>

> **Remember:** React compares old and new elements at each spot. Same type: keep it and change what differs. Different type: throw it away and build new.

<details class="more"><summary>📖 More detail: the rules, and the words you will hear</summary>

The old React docs describe the compare as a quick rule of thumb with two guesses ([Reconciliation, old docs](https://github.com/reactjs/reactjs.org/blob/event-system-warning/content/docs/reconciliation.md)):

1. Two elements of different types produce different trees.
2. You can hint which children stay the same with a `key` (card 7).

What React does with each case:

- **Different types:** it tears down the old tree and builds the new one from scratch. State in the old tree is lost.
- **Same type, a page element** (like `div`): it keeps the same page node and updates only the attributes that changed. Then it compares the children.
- **Same type, a component** (like `Form`): it keeps the same component with its state. It gives it the new props, calls it, and compares what it returns.

The compare happens inside the render step. The page is only written in commit.

Interview words: *reconciliation*, *virtual DOM*, *diffing*. The "virtual DOM" is this idea: a cheap description of the page that React compares with the last one, instead of touching the real page each time. The inner tree React uses to do this work is called *Fiber* (see Go deeper).

If an element is the same as last time, the page is not touched. The docs show this with a clock: the `<h1>` text changes every second, and the text you typed in the `<input>` stays.

</details>

## 5. State sits at a spot, not in a variable

Think of hotel rooms. Room 1 holds a guest's bags. If the same kind of guest stays in room 1, the bags stay. If a different kind of guest moves in, the room is cleared.

| Spot 1 before | Spot 1 after | State of spot 1 |
|---|---|---|
| Form | Form (new props) | kept |
| Form | p | lost |
| p | Form | starts empty |

React holds your state inside itself. It matches each piece of state to a spot in the tree, and to the type at that spot.

```jsx
function Page({ isEdit }) {
  return isEdit
    ? <Form mode="edit" />
    : <Form mode="new" />;
}
```

Notice: both branches put a `Form` at the same spot. The analogy stops here: the spot is a place in React's tree, not a place on the screen.

<details class="guess"><summary>🤔 Guess: you type "Sneakers" in the edit form. Then isEdit becomes false. What does the input show? Press to check.</summary>

Still "Sneakers". It is the same type at the same spot, so React keeps the Form and its state. Only the prop changed.

This is a real bug in admin screens that reuse one form for "edit" and "create". The fix is a key (card 7).

</details>

> **Remember:** state belongs to a spot in the tree and a component type. Same type at the same spot keeps state. A different type clears it.

<details class="more"><summary>📖 More detail: position, not the JSX text</summary>

The docs say it this way: "it's the position in the UI tree, not in the JSX markup, that matters to React" ([Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)).

- Two `<Counter />` at different spots have separate state.
- Both branches of a `? :` that give the same type at the same spot share state.
- Changing the parent (`<div>` to `<section>`) resets everything below it.
- A different type at the spot clears the state of everything under it.

What a real React 19.3.1 run showed for the Form above:

| Step | The input holds |
|---|---|
| Type "Sneakers" in the edit form | Sneakers |
| Switch to the new form (same type) | Sneakers |
| Switch to `<p>Read only</p>` | (no input) |
| Switch back to the form | empty |

</details>

## 6. Mistake: a component inside a component

Here is a bug that looks fine. A component is defined inside another component. You type in its input, then something in the parent changes. Your text disappears.

```mermaid
graph TB
    A["Outer runs"] --> B["JavaScript makes a new Inner function"]
    C["Outer runs again"] --> D["JavaScript makes ANOTHER new Inner function"]
    B ~~~ C
    D --> E["A new function is a new type. The old Inner and its state are thrown away"]
```

Notice: the code looks harmless. The bug is that `Inner` is created again on every run of `Outer`.

```jsx
function Outer() {
  const [n, setN] = useState(0);
  function Inner() {
    const [t, setT] = useState("");
    return <input value={t}
      onChange={e => setT(e.target.value)} />;
  }
  return (<>
    <button onClick={() => setN(n + 1)}>
      n={n}</button>
    <Inner />
  </>);
}
```

<details class="guess"><summary>🤔 Guess: you type "abc", then click the button. What does the input show? Press to check.</summary>

Empty. Each time Outer runs, `Inner` is a brand new function. React sees a different type at the same spot and starts a fresh Inner. This was checked in React 19.3.1: "abc" turned into an empty box.

The fix: move `Inner` outside `Outer`. Then it is the same function every time. With that change, "abc" stayed.

</details>

> **Remember:** never define a component inside another component. A new function each render is a new type, so the state is lost.

<details class="more"><summary>📖 More detail: how to spot it, and what is allowed</summary>

You also lose focus, scroll position and any animation, because React builds new page nodes each time.

- A helper that is only **called** like a function, `{renderRow(item)}`, is fine. It does not make a new type. It is only a function call that returns elements.
- A component **used** as a tag, `<Row />`, must be defined outside.
- The docs warn about this on the same page as above: "don't nest component definitions".
- The ESLint plugin `eslint-plugin-react` has a rule for it, `react/no-unstable-nested-components`.

</details>

## 7. Keys: a name tag (a teaser)

React compares by spot. That is a problem for a list. If you add an item at the top, every spot gets a different item.

| Spot | Old list | New list |
|---|---|---|
| 1 | B | A |
| 2 | C | B |
| 3 | (none) | C |

A **key** is a name tag. With a key, React matches items by name, not by spot. Then B stays B, and only A is new.

<details class="guess"><summary>🤔 Guess: each list item has a text box. You typed a note in the box of item B. You add item A at the top. Without keys, where is your note? Press to check.</summary>

In the first box, which now shows item A. The state stays at the spot, not with the item.

With a stable id as key, the note moves with B and stays in the second box. Both results were checked in React 19.3.1.

</details>

> **Remember:** a key is a name tag. React matches items by name, not by spot. Changing a key resets the state.

<details class="more"><summary>📖 More detail: keys also reset state on purpose</summary>

Lesson [04. Lists and keys](04-lists-and-keys.md) is all about keys. Three facts to keep for now:

- A key is part of a component's identity at its spot. Give it a new key, and React sees a new component.
- This is a handy reset: `<Form key={product.id} product={product} />`. When you pick another product, the form starts fresh. The docs use the same idea for a chat with `key={to.id}`.
- Keys need only be unique among siblings. Do not use `Math.random()`. It makes a new key every render, so every item is thrown away every time ([Rendering Lists](https://react.dev/learn/rendering-lists)).

</details>

## 8. One click, step by step

Now put it all together. You click "Add" on a product page. Here is what happens.

```mermaid
sequenceDiagram
    participant U as You
    participant R as React
    participant F as Your functions
    participant P as Page
    U->>R: click, handler calls setQty
    R->>R: Trigger. Queue a render
    R->>F: Render. Call ProductPage
    R->>F: Call Header, CartBadge, Footer
    R->>R: Compare new elements with old
    R->>P: Commit. Change one text
```

Notice: four functions ran. Only one thing on the page changed.

<details class="guess"><summary>🤔 Guess: ProductPage, Header, CartBadge and Footer all ran. How many things on the real page changed? Press to check.</summary>

One. The text in CartBadge went from "Cart: 0" to "Cart: 1". React compared the old and new elements and found that nothing else was different.

</details>

> **Remember:** many functions can run in one update. Commit changes only what is different.

<details class="more"><summary>📖 More detail: the trace, step by step</summary>

The code is `ProductPage` with `const [qty, setQty] = useState(0)`. It renders `Header`, `CartBadge qty={qty}`, an Add button and `Footer`.

| Step | What React does | Functions called | The page shows |
|---|---|---|---|
| 0 | Nothing. React holds last render's elements. `qty` is 0 | none | Cart: 0 |
| 1 | You click. The handler calls `setQty(1)`. `qty` in this render is still 0 | none | Cart: 0 |
| 2 | Trigger. React queues a render of ProductPage | none | Cart: 0 |
| 3 | Render. React calls ProductPage. `useState` gives back 1. It returns new elements | ProductPage | Cart: 0 |
| 4 | Render. React calls the children in order. Props did not matter | Header, CartBadge, Footer | Cart: 0 |
| 5 | Compare. Old against new, spot by spot. Same types. Only the CartBadge text differs | none | Cart: 0 |
| 6 | Commit. React changes that one text | none | Cart: 1 |

A real React 19.3.1 run (in a simulated browser) matched this: four calls, and one change to the page (one text node).

**Step through it yourself:** [Render, compare, commit stepper](visuals/03-render-and-diff.html). Press Next and watch the functions, the two element trees and the real page. It has a second scene for same type against different type.

</details>

## 9. Why it matters and what it costs

Interview words: *re-render*, *reconciliation*, *virtual DOM*, *render phase*, *commit phase*, *unmount*.

- **Without it:** you add `memo` everywhere and still cannot say why something runs. Form text vanishes or sticks around, and you do not know why.
- **With it:** you can answer "why did this re-render?" in two sentences. You can say when state is kept or lost.
- **The cost:** a render runs your functions, so heavy work in render is slow. The compare itself is cheap. Do not optimize early. Measure first, and then use `memo`, a smaller component, or the React Compiler.

How this differs from lesson 14: lesson 14 is about **where** a page is built (server or browser). This lesson is about what React does in the browser after the page is alive.

## 10. Watch and play

Links checked on 2026-12-01. Every react.dev page and the GitHub page were opened. The two videos come from the official video list on react.dev. YouTube itself could not be opened from where this lesson was made, so the title and speaker come from that list, and the length was not checked.

- **Play with it:** [Render, compare, commit stepper](visuals/03-render-and-diff.html) in this folder. Guess first, then press Next. Try both scenes.
- **Read:** [Render and Commit](https://react.dev/learn/render-and-commit). The official page for cards 1 to 3. Has small examples you can edit.
- **Read:** [Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state). Cards 5 to 7, with the Counter and Chat examples.
- **Read:** [Reconciliation, old docs](https://github.com/reactjs/reactjs.org/blob/event-system-warning/content/docs/reconciliation.md). The shortest text on the compare rules (card 4). Old, but the rules did not change.
- **Play with it:** [React Developer Tools](https://react.dev/learn/react-developer-tools). Install it, open the Profiler tab, press record, click, and see which components ran.
- **Video:** [Rethinking Best Practices](https://www.youtube.com/watch?v=x7cQ3mrcKaY) by Pete Hunt, JSConf EU 2013. The talk that made the "render everything, change little" idea famous.

<details><summary>More links (optional)</summary>

- **Video:** [Forget About Memo](https://www.youtube.com/watch?v=lvhPq5chokM) by Lauren Tan, React Conf 2024. How the React Compiler skips work for you. Watch it after card 3.
- **Read:** [State as a Snapshot](https://react.dev/learn/state-as-a-snapshot). Why `setQty` does not change `qty` in the render you are in.
- **Read:** [Keeping Components Pure](https://react.dev/learn/keeping-components-pure). Why render must have no side effects.
- **Read:** [Understanding Your UI as a Tree](https://react.dev/learn/understanding-your-ui-as-a-tree). The render tree, with pictures.
- **Read:** [React Compiler 1.0](https://react.dev/blog/2025/10/07/react-compiler-1). What it does and when to turn it on.

</details>

## 11. Practice

**A. Predict the output** (write your answer before opening)

```jsx
function Parent() {
  const [n, setN] = useState(0);
  console.log("Parent");
  return (<>
    <button onClick={() => setN(n + 1)}>
      +</button>
    <Child />
  </>);
}
function Child() {
  console.log("Child");
  return <p>Hi</p>;
}
```

You click the button once. What prints (Strict Mode off)? Then, what if the button called `setN(0)` and `n` is already 0?

<details><summary>Answer</summary>

Click with `setN(n + 1)`: `Parent` then `Child`. Child has no props, and it still runs because its parent ran.

Click with `setN(0)` when `n` is already 0: usually nothing prints. React sees the same value and skips the component and its children. (The docs say React may still call the component once before it skips.)

</details>

**B. Fix the bug**

A product admin page shows a list of products. You click one, and a form opens on the right. You type a note, then you click another product. The old note is still in the form.

```jsx
<ProductForm product={selected} />
```

<details><summary>Answer</summary>

The form is the same type at the same spot, so React keeps its state. Give it a key that changes with the product:

```jsx
<ProductForm
  key={selected.id}
  product={selected} />
```

A new key means a new component, so the form starts fresh each time you pick a product.

</details>

**C. Write it yourself**

Build the compare step in plain JavaScript. Open [`practice/03-tiny-diff.js`](practice/03-tiny-diff.js). The rules are in the comment at the top. Fill in `diff(oldNode, newNode)`, then run:

```bash
node --test learn/react/practice/03-tiny-diff.test.js
```

The tests cover changed text, changed props, a different type (everything under it is thrown away), added and removed children, and the "insert at the start" case that shows why keys exist.

<details><summary>One possible answer</summary>

```js
function diff(oldNode, newNode, path = "0") {
  if (oldNode === undefined) {
    return [{ op: "add", path, node: newNode }];
  }
  if (newNode === undefined) {
    return [{ op: "remove", path }];
  }
  const oldText = typeof oldNode === "string";
  const newText = typeof newNode === "string";
  if (oldText && newText) {
    return oldNode === newNode
      ? []
      : [{ op: "text", path, value: newNode }];
  }
  if (oldText !== newText
      || oldNode.type !== newNode.type) {
    return [{ op: "replace", path, node: newNode }];
  }

  const patches = [];
  for (const name of Object.keys(newNode.props)) {
    if (oldNode.props[name] !== newNode.props[name]) {
      patches.push({ op: "prop", path, name,
        value: newNode.props[name] });
    }
  }
  for (const name of Object.keys(oldNode.props)) {
    if (!(name in newNode.props)) {
      patches.push({ op: "prop", path, name,
        value: undefined });
    }
  }
  const count = Math.max(
    oldNode.children.length,
    newNode.children.length);
  for (let i = 0; i < count; i++) {
    patches.push(...diff(
      oldNode.children[i],
      newNode.children[i],
      path + "." + i));
  }
  return patches;
}
```

Notice the order of the checks. A different type returns `replace` and never looks inside. That is the rule "throw away everything under it". Children are matched by index, which is exactly why a list needs keys.

</details>

## 12. Interview question

**Q:** "Why does my React component re-render? And how does React decide what to change in the DOM?"

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** the screen must follow the data, but touching the page is slow, and it can wipe what the user typed. React must update only what changed, and keep state in the right place.
2. **How it works:** every update has three steps. Trigger: a state change queues a render. Render: React calls my component function and its children, which gives new elements. It compares them with the old elements, spot by spot. Same type at the same spot is kept, and only the differences are noted. A different type is thrown away and rebuilt, and its state is lost. Commit: React applies only the differences to the real DOM. A component runs again when its own state changes or its parent runs, even if its props are the same.
3. **Tradeoff:** running many functions is cheap, but heavy work in render is slow. I measure first, then use `memo`, split components, or turn on the React Compiler. The compare is by position and type. So a list needs stable keys, and a component defined inside another component loses its state on every render.
4. **My example:** *This is an idea, not a fact. Replace it with a real story.* In an admin CMS (DBO had one), an edit form is often reused for creating a new item. If the form keeps old text when I pick another item, I know it is the same type at the same spot. I give it `key={item.id}` to reset it. In ZWS (React Native) the same three steps apply. Only the commit step differs: it changes native views, not browser elements.

</details>

## 13. Explain it back

Close this file. Press the **Record my explanation** button under this heading and explain the three steps like to a new junior, in 4 parts: problem, how it works, tradeoff, my example. Say why a component runs again, and when state is kept or lost. Then save the transcript into `my-learning/recordings/`, or write your best version below. Run `/explain-check react rendering` or ask `coach my explanation`.

### My explanation

Rendering is React calling my components to make a new description of the screen. Reconciliation compares that new description with the old one, and finds the smallest set of changes. Two things make React draw again: my state changes, or my parent runs. The tradeoff: a child runs again whenever its parent runs, so I keep state low, close to the parts that use it, and I split components so only the changed part runs. In ZWS, a product list grows as the user scrolls. Each row needs a stable key, so React keeps the right row when new items are added.

### Coach feedback

First try: pass on the two triggers (own state, or parent runs) and on the ZWS list example. Gap 1: render and commit are mixed up. Render only calculates new elements. Only commit writes to the real page. Gap 2: the tradeoff. A child runs again when its parent runs, even with the same props, so the goal is to keep state low and split components. Gap 3: "minimal offset" is not the phrase. Say "the smallest set of changes". Gap 4: the list example needs stable keys, or React matches rows by position.

## 14. Review questions (day 1, 3, 7, 21)

1. Name the three steps of an update. Which one changes the real page?
2. Give the two reasons a component runs again. Does same props stop it?
3. Old: `<Form />`. New: `<p>Read only</p>`, at the same spot. What does React do, and what happens to the state?
4. Why is a component defined inside another component a bug?
5. Draw the picture from card 1 from memory.

<details><summary>Answers</summary>

1. Trigger, render, commit. Commit changes the page.
2. Its own state changed, or its parent ran. No, the same props does not stop it (unless `memo` or the Compiler).
3. Different type: React throws the old Form away and builds a `p`. The Form's state is lost.
4. Each parent run makes a new function, which is a new type. React throws the old one away, so its state resets.
5. Trigger, then render (call your functions, compare), then commit (change the real page). Render is paper. Commit is the builder.

</details>

## 15. Go deeper (optional)

None of this is needed for the cards above.

<details><summary>Fiber, and why render can pause</summary>

Fiber is the name of React's inner tree of work. The elements you return are thrown away after each render. The Fiber nodes stay, and they hold your state. This is why state lives "at a spot".

Because render is a pure calculation, React 18 and later can pause it, do something more urgent, and start again. The commit step cannot be paused. So side effects must not live in render.

</details>

<details><summary>Many updates, one render</summary>

If you call `setState` several times in one click handler, React batches them into one render. Lesson 05 covers this and the updater form `setN(n => n + 1)`.

</details>

<details><summary>Hidden parts that keep their state: Activity</summary>

`<Activity mode="hidden">` hides its children but keeps their state, unlike conditional rendering, which throws the state away ([Activity](https://react.dev/reference/react/Activity)). While hidden, the children can still run again, at a lower priority.

</details>

<details><summary>Same rules in React Native</summary>

The render tree does not depend on the platform. React Native uses the same trigger, render and compare. Only the commit step differs: it changes native views, not browser elements ([Understanding Your UI as a Tree](https://react.dev/learn/understanding-your-ui-as-a-tree)).

</details>

<details><summary>What is new in 19.3 (2026-09-09) for rendering</summary>

React 19.3 made Transitions render independently, so a slow one no longer blocks others, and made View Transitions and Fragment Refs stable ([React 19.3](https://react.dev/blog/2026/09/09/react-19-3)). The three steps and the compare rules in this lesson did not change.

</details>

## Connected lessons

- [02. Props and state](02-props-and-state.md): where state and props come from. This lesson is what happens when they change.
- [04. Lists and keys](04-lists-and-keys.md): the next lesson. Card 7 was only a teaser.
- [05. useState](05-usestate.md): batching, functional updates and why state is a snapshot.
- [08. useMemo and useCallback](08-usememo-and-usecallback.md) and [13. Performance](13-performance.md): how to skip runs when it really hurts.
- [14. Next.js rendering](14-next-js-rendering.md): where the page is built. This lesson is what React does once it is alive in the browser.
