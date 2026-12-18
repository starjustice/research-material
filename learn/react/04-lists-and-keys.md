# 04. Lists and keys

> **Subject:** React · **Lesson:** 04 · **Made:** 2026-12-01 · **Status:** learning
>
> **You will be able to:** say what a key is, and show step by step why `key={index}` puts typed text on the wrong row after a delete.
>
> **Before this:** [Rendering and reconciliation](03-rendering-and-reconciliation.md) · **Next:** [useState](05-usestate.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 20 minutes for the cards.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- A key is the name tag of an item. React matches old rows to new rows by key, not by position.
- `map` turns an array into rows. Give each row a key from your data.
- A good key is stable and unique. It names the item, not its position.
- With index keys, the memory stays in the slot, not with the item. After a delete, an insert or a reorder, it lands on the wrong row.
- A key must stay the same for the same item. Never make keys while rendering.
- A key only needs to be unique among its siblings, the rows of one list.
- A different key means a different component. React throws the old one away and starts fresh.
- Put the key on the outermost element that `map` returns, not on something inside it.
<!-- quick-summary:end -->

## 1. The idea: name tags, not seat numbers

Picture a talk with three seats. A helper puts a sticky note on each seat with what each guest wrote. Ann leaves.

- Notes tied to **seats**: seat 1 now holds Ben, with Ann's note.
- Notes tied to **name tags**: Ben keeps only his own note.

Each row in a list keeps some memory, like the text you typed. React calls this **state**. A **key** is the name tag. React uses it to match old rows to new rows.

```mermaid
graph TB
    A["Old list<br/>key 11 Ann<br/>key 12 Ben<br/>key 13 Cleo"] -->|React matches by key| B["New list<br/>key 12 Ben<br/>key 13 Cleo"]
    B --> C["12 and 13 are kept<br/>11 is removed"]
```

Notice: React never reads the names. It only checks if two keys are equal. That is where the name tag story stops being true.

<details class="guess"><summary>🤔 Guess: Ann is deleted from a list of three. With name tags, which rows does React keep? Press to check.</summary>

Ben and Cleo, each with their own memory. Only Ann's row is thrown away.

</details>

> **Remember:** a key is the name tag of an item. React matches old rows to new rows by key, not by position.

<details class="more"><summary>📖 More detail: the four words, and where this sits</summary>

- **Key:** the name tag you give each row, so React can tell rows apart between draws.
- **State:** the memory a row keeps, like the text you typed in it. Lesson 05 goes deep on it.
- **Siblings:** the rows in the same list, under the same parent.
- **Remount:** React throws a component away and builds a new one. All its memory is gone.

Matching old rows to new rows is part of what lesson [03](03-rendering-and-reconciliation.md) calls reconciliation. This lesson is the "how does React know which row is which" part.

</details>

## 2. Drawing a list with map

`map` turns an array into a list of rows. Each row gets a `key` from your data.

```mermaid
graph TB
    A["Array<br/>Ann and Ben"] -->|map| B["li with key 11"]
    A -->|map| C["li with key 12"]
    B --> D["ul"]
    C --> D
```

```jsx
const people = [
  { id: 11, name: "Ann" },
  { id: 12, name: "Ben" },
];

<ul>
  {people.map((p) => (
    <li key={p.id}>{p.name}</li>
  ))}
</ul>
```

Notice: the key is a hint for React only. It does not show on the page.

<details class="guess"><summary>🤔 Guess: you forget the key. What does React do? Press to check.</summary>

It still draws the list. It prints a warning in the console: `Each child in a list should have a unique "key" prop.` And it quietly uses the array index as the key. Card 4 shows why that is risky.

</details>

> **Remember:** `map` turns an array into rows. Give each row a key from your data.

<details class="more"><summary>📖 More detail: what React really gets, with the exact output</summary>

`map` returns a list of elements. Each element carries its key. This plain JavaScript shows the same shape:

```js
const rows = people.map((p) => ({
  type: "li",
  key: p.id,
  text: p.name,
}));
console.log(rows);
```

Output:

```
[
  { type: 'li', key: 11, text: 'Ann' },
  { type: 'li', key: 12, text: 'Ben' }
]
```

Real React keeps the key as text: the keys of the real elements are `['11', '12']` (checked 2026-12-01).

Your component never receives `key` as a prop. If it needs the id, pass a second prop: `<Row key={p.id} id={p.id} />`.

Source: [Rendering Lists, react.dev](https://react.dev/learn/rendering-lists). React 19 did not change how keys work. The [React 19 post](https://react.dev/blog/2024/12/05/react-19) still uses `key={comment.id}` in its list example.

</details>

## 3. Where a good key comes from

A good key is **stable** (the same item always has the same key) and **unique** among siblings. The id is the item's name. The index is only where it stands today.

| Key choice | What it names | After you delete row 1 |
|---|---|---|
| id from your data | the item | the memory follows the item |
| array index | the slot | the memory stays in the slot |

Notice: the table is the whole lesson in two rows. Cards 4 and 5 show what breaks.

<details class="guess"><summary>🤔 Guess: your list comes from Prisma `findMany` on a PostgreSQL table. What is the key? Press to check.</summary>

The row's `id`, the primary key. The database already made it unique and it never changes.

</details>

> **Remember:** a good key is stable and unique. It names the item, not its position.

<details class="more"><summary>📖 More detail: where ids come from, and React Native</summary>

The docs give two sources:

- **Data from a database:** use its ids. In your stack that is the Postgres `id` that Prisma or Hasura returns.
- **Data made in the browser** (for example a note the user just added): make an id **once, when the item is created**. Use `crypto.randomUUID()` or a counter. Never make it while drawing the list.

In React Native, `FlatList` does the same job with `keyExtractor`. Its default checks `item.key`, then `item.id`, and only then falls back to the index. Source: [FlatList, reactnative.dev](https://reactnative.dev/docs/flatlist).

An idea, not a fact about my projects: a cart list in a React Native store like ZWS would use the cart line id, not the position.

</details>

## 4. Mistake 1: key={index}

The problem: with `key={index}`, the key is the **position**. When items move, the keys stay in place and the data slides under them.

```mermaid
graph TB
    A1["Before<br/>key 0 Ann hello<br/>key 1 Ben<br/>key 2 Cleo"] -->|delete Ann| B1["After<br/>key 0 Ben hello<br/>key 1 Cleo"]
    B1 ~~~ A2["Before<br/>key 11 Ann hello<br/>key 12 Ben<br/>key 13 Cleo"]
    A2 -->|delete Ann| B2["After<br/>key 12 Ben<br/>key 13 Cleo"]
```

Notice: top is `key={index}`, bottom is `key={p.id}`. At the top, Ben ends up with Ann's `hello`. No error, no warning.

```jsx
{people.map((p, i) => (
  <Row key={i} person={p} />
))}
```

<details class="guess"><summary>🤔 Guess: you type hello in Ann's row, then delete Ann. Which row shows hello? Press to check.</summary>

**Ben's.** Key 0 still exists after the delete, so React keeps the old row for key 0 and only changes the name. The `hello` was in that row's memory. The fix is `key={p.id}`.

</details>

> **Remember:** with index keys, the memory stays in the slot, not with the item. After a delete, an insert or a reorder, it lands on the wrong row.

<details class="more"><summary>📖 More detail: step by step, what React does</summary>

The list is Ann (id 11), Ben (12), Cleo (13). Each row has a box to type a note. The same steps with each kind of key:

| Step | What happens | Memory (key: note) with index keys | Memory with id keys |
|---|---|---|---|
| 1 | First draw | 0: empty, 1: empty, 2: empty | 11: empty, 12: empty, 13: empty |
| 2 | You type `hello` in Ann's row | 0: **hello**, 1: empty, 2: empty | 11: **hello**, 12: empty, 13: empty |
| 3 | You delete Ann. New list: Ben, Cleo | new keys are 0 and 1 | new keys are 12 and 13 |
| 4 | React asks: which old keys are still here? | 0 and 1 stay, **2 is thrown away** | 12 and 13 stay, **11 is thrown away** |
| 5 | React draws the kept rows with the new names | 0: Ben + hello, 1: Cleo | 12: Ben, 13: Cleo |
| 6 | The user sees | **Ben shows hello. Wrong.** | Ben and Cleo are empty. Right. |

**Step through it yourself:** [index keys against id keys](visuals/04-index-key-bug.html). Press Next and watch the memory boxes.

The same bug in other changes. I typed `x` in one row and changed the list. I ran this in real React 19.3.1 (checked 2026-12-01). The row shown is where `x` ended up:

| Change | `key={index}` | `key={id}` |
|---|---|---|
| Delete the first row (Ann) | Ben | nobody, it left with Ann |
| Insert Zed at the top (typed in Ann's row) | Zed | Ann |
| Reverse the list (typed in Ann's row) | Cleo | Ann |

An input with no state of its own (an uncontrolled input) has the same bug. React reuses the same page element, so the typed text stays in it. I checked that too: Ben's row showed `hello`.

</details>

## 5. Mistake 2: Math.random() as a key

The problem: a key must stay the same for the same item. A random key is new on every draw. So no key ever matches.

```mermaid
graph TB
    A["Draw 1<br/>keys 0.12 0.77 0.31"] -->|a new key every draw| B["Draw 2<br/>keys 0.55 0.08 0.93"]
    B --> C["No key matches<br/>3 rows thrown away<br/>3 rows built new"]
```

```jsx
{people.map((p) => (
  <Row key={Math.random()} person={p} />
))}
```

<details class="guess"><summary>🤔 Guess: random numbers are unique. So why is this worse than the index? Press to check.</summary>

Unique is not enough. The key must also be **stable**. Every draw, React throws away every row and builds new ones. Typed text is lost, and the input loses focus. It is also slow. Use `key={p.id}`.

</details>

> **Remember:** a key must stay the same for the same item. Never make keys while rendering.

<details class="more"><summary>📖 More detail: what I measured</summary>

I counted how often a row was built (mounted) in real React 19.3.1 (checked 2026-12-01). The list had 3 rows and I made the page draw again two more times:

| Key | Rows built after the first draw | After two more draws |
|---|---|---|
| `Math.random()` | 3 | 9 |
| `p.id` | 3 | 3 |

The same bug hides in `key={crypto.randomUUID()}` inside `map`. Make the id once, when the item is created, and keep it in your data.

The docs say it plainly: random keys cause "all your components and DOM being recreated every time", and the list items lose "user input". Source: [Rendering Lists, react.dev](https://react.dev/learn/rendering-lists).

</details>

## 6. Keys only need to be unique among siblings

Keys are checked only inside one list, among **siblings**. Two different lists can use the same keys.

```mermaid
graph TB
    P["Page"] --> L1["List A<br/>keys 5 6 7"]
    P --> L2["List B<br/>keys 5 6 7"]
```

Notice: this is fine. Trouble starts only when two rows **in the same list** share a key.

<details class="guess"><summary>🤔 Guess: two lists on one page both have an item with key 5. Is that a problem? Press to check.</summary>

No. Keys are matched only among siblings. The docs say it is fine to use the same keys in different arrays. Two rows with key 5 **in one list** is the problem, and React warns.

</details>

> **Remember:** a key only needs to be unique among its siblings, the rows of one list.

<details class="more"><summary>📖 More detail: the duplicate warning, and keys on groups</summary>

With two siblings that share a key, React 19.3.1 printed: `Encountered two children with the same key`. React then cannot tell the two rows apart, and the rows can be repeated or dropped when the list changes.

To give a key to a group of elements, use the long fragment. The short `<>...</>` cannot take a key:

```jsx
import { Fragment } from "react";

people.map((p) => (
  <Fragment key={p.id}>
    <h3>{p.name}</h3>
    <p>{p.bio}</p>
  </Fragment>
));
```

Source: [Fragment, react.dev](https://react.dev/reference/react/Fragment).

</details>

## 7. A key on purpose: start fresh

The problem: a chat screen keeps a draft message. You pick another person. React sees the **same** `Chat` in the **same** place, so it keeps the draft. Your half written message is now about to go to the wrong person.

```mermaid
graph TB
    A["Chat with Ann<br/>draft text typed"] -->|pick Ben with no key| B["Same Chat kept<br/>draft text still there"]
    B ~~~ C["Chat with Ann<br/>draft text typed"]
    C -->|pick Ben with key user.id| D["New Chat built<br/>draft text empty"]
```

```jsx
<Chat key={user.id} user={user} />
```

Notice: a key is not only for lists. Any component can have one.

<details class="guess"><summary>🤔 Guess: you add `key={user.id}` and pick another user. What happens to the Chat? Press to check.</summary>

React sees a different key, so it treats this as a different component. It throws the old Chat away with all its memory (a remount) and builds a new one. The draft is empty.

</details>

> **Remember:** a different key means a different component. React throws the old one away and starts fresh.

<details class="more"><summary>📖 More detail: the cost, and when not to use it</summary>

I ran this in real React 19.3.1 (checked 2026-12-01). I typed `draft`, then switched the user. Without a key the input still said `draft`. With `key={user.id}` it was empty.

The docs show the same idea in three places: the chat example in [Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state), the `Profile` example in [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect), and the Reset button in the [useState reference](https://react.dev/reference/react/useState).

**The cost:** a remount builds the whole subtree again and runs its setup again. Use it when the thing is **really a different thing** (another user, another record). Do not use a changing key just to force the page to draw again.

An idea, not a fact about my projects: an edit form in an admin CMS like DBO's, with `key={record.id}`, clears the form when you open another record.

</details>

## 8. Mistake 3: the key on the wrong element

The problem: the key must sit on the element that `map` **returns**. A key on something inside it does not count.

```mermaid
graph TB
    M["map returns one element per item"] --> D["div needs the key"]
    D --> R["Row with the key is too deep"]
```

```jsx
// Wrong: the div has no key
people.map((p) => (
  <div>
    <Row key={p.id} person={p} />
  </div>
));
```

<details class="guess"><summary>🤔 Guess: the code has a key on Row. Why does React still warn? Press to check.</summary>

The element that `map` returns is the `div`, and it has no key. Move the key up: `<div key={p.id}>`. (I ran this in React 19.3.1 and got the same missing key warning.)

</details>

> **Remember:** put the key on the outermost element that `map` returns, not on something inside it.

<details class="more"><summary>📖 More detail: how to spot it fast</summary>

Look at what the arrow function returns. The first tag after `return` or `=>` is where the key goes. If you wrap a row in a new tag later, move the key to the new outer tag.

For a group with no wrapper tag, use `<Fragment key={...}>` (card 6).

</details>

## 9. Why it matters and what it costs

- **Without keys that name the item:** typed text, open menus and checkboxes jump to the wrong row. Nothing crashes, so the bug is easy to ship.
- **With stable ids:** React keeps, moves or removes exactly the rows that changed. Memory follows the item.
- **The cost:** you need an id on every item, so keep one in the data. And a key on purpose causes a remount, which rebuilds that part of the page.

Index keys are fine when **all three** are true: the list never reorders, inserts or deletes, and its rows keep no memory. The docs' example is the lines of a poem.

## 10. Watch and play

Every link was opened on 2026-12-01 and loaded. I found video links in search, but this session could not open YouTube, so I could not check a video. I left videos out on purpose.

- **Play with it:** [Step page: index keys against id keys](visuals/04-index-key-bug.html) - guess first, then press Next in both tabs.
- **Play with it:** [Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state) - editable examples. Scroll to the last challenge, "Fix misplaced state in the list", and fix `key={i}` yourself.
- **Read:** [Rendering Lists](https://react.dev/learn/rendering-lists) - the rules of keys and the warning about `Math.random()`.
- **Read:** [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) - find "Resetting all state when a prop changes".
- **Read:** [Fragment](https://react.dev/reference/react/Fragment) - "Rendering a list of Fragments".
- **Read:** [FlatList](https://reactnative.dev/docs/flatlist) - the `keyExtractor` prop, for React Native.

## 11. Practice

**A. Predict the output** (write your answer before opening)

A list uses `key={i}`. The rows are Ann, Ben, Cleo, each with a box to type in. You type `x` in **Cleo's** row. Then the code adds Zed at the top. The list is now Zed, Ann, Ben, Cleo. Which row shows `x`?

<details><summary>Answer</summary>

**Ben's row.** Cleo was key 2. In the new list, key 2 is Ben, so the box for key 2 now draws Ben, with its `x`. Cleo is now key 3, which is new, so her box is empty. With `key={p.id}`, the `x` would stay on Cleo. (I ran this in React 19.3.1.)

</details>

**B. Fix the bug**

Users report that after they delete a task, the checkbox ticks move to the wrong tasks.

```jsx
{tasks.map((task, index) => (
  <li key={index}>
    <TaskRow task={task} onDelete={remove} />
  </li>
))}
```

<details><summary>Answer</summary>

The key is the position, so each tick stays in its slot while the tasks slide up. Use the task's id from the database:

```jsx
{tasks.map((task) => (
  <li key={task.id}>
    <TaskRow task={task} onDelete={remove} />
  </li>
))}
```

</details>

**C. Write it yourself**

Open [practice/04-match-by-key.js](practice/04-match-by-key.js). It is plain JavaScript, with no React. You write two small functions that do what React does with a list:

1. `matchByKey(oldKeys, newKeys)` returns which keys are kept, added and removed.
2. `carryState(oldRows, newRows)` gives each new row the memory of the old row with the same key.

Run `node --test learn/react/practice/04-match-by-key.test.js`. It fails at first. Make it pass. The last tests show the index key bug in plain code.

<details><summary>One possible answer</summary>

```js
function assertUnique(keys) {
  const seen = new Set();
  for (const key of keys) {
    if (seen.has(key)) {
      throw new Error("duplicate key: " + key);
    }
    seen.add(key);
  }
}

function matchByKey(oldKeys, newKeys) {
  assertUnique(oldKeys);
  assertUnique(newKeys);
  const oldSet = new Set(oldKeys);
  const newSet = new Set(newKeys);
  return {
    kept: newKeys.filter((k) => oldSet.has(k)),
    added: newKeys.filter((k) => !oldSet.has(k)),
    removed: oldKeys.filter((k) => !newSet.has(k)),
  };
}

function carryState(oldRows, newRows) {
  const oldState = new Map(
    oldRows.map((r) => [r.key, r.state])
  );
  return newRows.map((r) => ({
    key: r.key,
    state: oldState.has(r.key) ? oldState.get(r.key) : "",
  }));
}
```

Checked: the tests fail on the stub (13 of 13) and pass with this answer (13 of 13).

</details>

## 12. Interview question

**Q:** Why does React need keys in a list? What goes wrong if you use the array index as the key?

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** when a list changes, React must decide which new row is which old row. Without a name for each item it can only match by position.
2. **How it works:** the key is the item's identity among its siblings. React matches old and new rows by key. It keeps the row (and its state) when the key is still there, builds a new row for a new key, and removes a row whose key is gone. With `key={index}` the key is the position. After a delete, an insert or a reorder, React keeps the row at that position and just changes its data. So typed text, a checked box or an open menu stays in the slot and shows on the wrong item.
3. **Tradeoff:** use a stable id from the data, like the database id. Never `Math.random()`, because every draw then rebuilds every row. Index keys are fine only for a list that never changes and holds no state. A key can also be used on purpose to reset a component, like `<Chat key={user.id} />`, at the price of a remount.
4. **My example:** an idea, not a fact: a list of editable rows, like cart lines in a React Native store (ZWS) or records in an admin CMS (DBO), keyed by the Postgres `id` that Prisma or Hasura returns. I will add a real bug I fixed only after I confirm it.

</details>

## 13. Explain it back

Close this file. Explain keys to a new junior in 4 parts (problem, how, tradeoff, my example). Draw the delete the first row picture from memory. Then write your best version below and run `/explain-check lists and keys` or ask the `explain-coach` agent to review it.

### My explanation

Keys are used in React in a list to differentiate the list of same-type rows that React draws in one tag.

It is used to make it easy to manipulate a list without making a bug where you manipulate the wrong item.

How it works: it checks by key what value is added after the list is drawn.

```jsx
{tasks.map((task, index) => (
  <li key={task.id}>
    <TaskRow task={task} onDelete={remove} />
  </li>
))}
```

The problem with a wrong key, like the index: when you delete an item, the index value is used by the next item after it. The value that was set in that index before can still be used by this item, because the index is the same.

In ZWS I use lists to show products and orders. I use the order id or the product id as the key.

### Coach feedback

**Passed**
- The problem: a wrong key (the index) gives the old memory to the next item after a delete. Your task example shows it well.
- Your example: product and order lists in ZWS, keyed by their id. That is the right kind of key.

**Vague (point to the sentence)**
- "how it work it check by key what value add after list draw". Say it this way: on each draw, React matches each old row to a new row with the same key. If the key is still there, the row keeps its memory. A new key makes a new row. A missing key removes its row.

**Memorized or loose**
- "keys use in react in list to differentiate list of same object". A key tells rows apart inside one list. It is not about the same object.

**Missing: the tradeoff**
- An index key is fine only when the list never changes order, never gets inserts or deletes, and its rows hold no memory.
- A random key (`Math.random()`) is bad, because it changes on every draw.
- You need a stable id on each item, so the data must have one.

**Better version, in your words**
React uses keys to tell rows apart in one list. On each draw, React matches each old row to a new row with the same key. If the key is still there, the row keeps its memory, like typed text. A new key makes a new row. A missing key removes the row. If the key is the index, the key is the position. After a delete, the next item gets the old key, so it gets the old memory. Use a stable id, like the product id or order id. In ZWS, the product and order lists use their id as the key. The tradeoff: an index key is fine only for a fixed list with no typed state. A random key is never good, because it changes every draw.

**Scores**
- Problem: pass. Mechanism: partly. Tradeoff: missing. Example: pass. Clarity: partly.
- Result: `learning`.

## 14. Review questions (day 1, 3, 7, 21)

1. What does a key tell React?
2. You type in the first row, then delete it. With `key={index}`, which row shows the text, and why?
3. Why is `Math.random()` a bad key, even though it is unique?
4. Draw the picture from card 4 from memory: before and after the delete, with index keys and with id keys.

<details><summary>Answers</summary>

1. Which item each row is, among its siblings. React uses it to match old rows to new rows.
2. The second row (the one that slides up). Key 0 still exists, so React keeps the first row's memory and only changes the name and data.
3. It is unique but not stable. It changes every draw, so no key matches. React throws away and rebuilds every row, and the typed text is lost.
4. Before: keys 0, 1, 2 with `hello` on key 0. After the delete with index keys: keys 0, 1, and Ben has `hello`. With id keys: keys 12, 13, nobody has `hello`.

</details>

## 15. Go deeper (optional)

Open these when you are ready. None of them is needed for the cards above.

<details><summary>Versions, edge cases, extra reading</summary>

- **Version:** at the time of writing, react.dev lists React 19.3 as the latest version (released 2026-09-09). I ran the checks in this lesson on React 19.3.1 with jsdom (checked 2026-12-01). The behavior of keys is the same as in earlier versions.
- **Position decides, not the code you wrote.** React keeps state for a component as long as the same component is drawn at the same place in the tree. A different component type at the same place resets it. This is why a component defined inside another component resets its state on every draw. See "Preserving and Resetting State" and lesson [03](03-rendering-and-reconciliation.md).
- **Filtered or sorted lists:** keys stay with the item. If you filter the list, an item that was hidden and comes back is a new row unless it stayed in the list.
- **Long lists:** for thousands of rows, the next step is not keys but showing only the visible rows. That is the virtualization topic in the performance lesson (13).
- **Video:** I did not include one, because I could not open a video page to check it. If you find a good one, check the title and channel before you trust it.

</details>

## Connected lessons

- [Rendering and reconciliation](03-rendering-and-reconciliation.md) - how React compares the old and new picture. Keys are how it matches the rows.
- [useState](05-usestate.md) - the memory that a key keeps or throws away.
- [The React interview guide](react-js-frontend-interview-guide.md) - a short keys question near the end.
