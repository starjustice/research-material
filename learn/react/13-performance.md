# 13. Performance

> **Subject:** React · **Lesson:** 13 · **Made:** 2026-12-05 · **Status:** ready
>
> **You will be able to:** find why a React screen is slow with the Profiler, then fix it with the right tool: skip extra draws, cache a slow calculation, show only the visible rows, or load less code.
>
> **Before this:** [State management choices](12-state-management-choices.md) · **Next:** [Next.js rendering](14-next-js-rendering.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 25 minutes for the cards.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- Measure first. Each fix answers one kind of slowness, and every fix has a cost.
- The Profiler tells you which components drew and how long they took. Fix what it shows, not what you guess.
- `memo` skips a draw only if every prop is the same by `Object.is`. One new function or object breaks it.
- React Compiler adds `memo` and `useCallback` caching at build time. It only works on code that follows the Rules of React.
- Use `useMemo` for work that takes about 1 ms or more. Measure it with `console.time` first.
- For long lists, draw only the visible rows. Fewer elements means a faster first draw and less memory.
- `lazy` plus `Suspense` loads a component's code only when it first shows. Use it for big parts most users do not open.
- `useDeferredValue` keeps the input fast and lets a slow part lag behind, then catch up.
- Caching cheap work only adds cost. Add `memo` and `useMemo` where the Profiler shows a real problem.
<!-- quick-summary:end -->

## 1. The idea: find the leak before you fix the pipe

Water drips under your sink. You could replace every pipe. Or you could look first, find the one loose joint and fix only that.

Performance work is the same. Every fix in this lesson costs something. So the order is always: **measure, find, fix, measure again.**

```mermaid
graph TB
    A["The screen feels slow"] --> B["Measure<br/>with the Profiler"]
    B --> C["Find the kind<br/>of slowness"]
    C --> D["Use the fix<br/>for that kind"]
    D --> E["Measure again"]
```

| What is slow | The fix | Card |
|---|---|---|
| too many draws | skip draws: `memo` or React Compiler | 3, 4 |
| one slow calculation | `useMemo` | 5 |
| too many rows | draw only the visible rows | 6 |
| too much code at the start | `lazy` | 7 |

Notice: each fix answers one kind of slowness. A fix for the wrong kind does nothing.

<details class="guess"><summary>🤔 Guess: a page takes 4 seconds before anything shows. Will `memo` help? Press to check.</summary>

Probably not. `memo` skips draws **after** the page is up. A slow first show usually means too much code or slow data. Look at code size (card 7) and data fetching first.

</details>

> **Remember:** measure first. Each fix answers one kind of slowness, and every fix has a cost.

<details class="more"><summary>📖 More detail: the four new words</summary>

- **Profiler:** a tool that records which components drew and how long each took. React DevTools has one, and React has a `<Profiler>` component.
- **Memoize:** keep the result of some work and give it back next time if nothing changed. `memo`, `useMemo` and `useCallback` all do this.
- **Virtualization:** draw only the rows you can see, not all 10,000. Also called windowing.
- **Code splitting:** cut the app's code into pieces that load only when needed.

"Draw again" means a re-render, as in lesson [03](03-rendering-and-reconciliation.md).

</details>

## 2. Measure: the Profiler

A search page has an input and a list of 200 rows. Each row is a bit slow (1 ms). You type one letter.

```jsx
<Profiler id="page" onRender={(id, phase,
  actualDuration) => console.log(
    actualDuration)}>
  <Page />
</Profiler>
```

| Setup | Rows drawn per key press | Time for one key press |
|---|---|---|
| plain rows | 200 | about 215 ms |
| rows skip with `memo` + `useCallback` | 0 | about 3 ms |

<details class="guess"><summary>🤔 Guess: why do all 200 rows draw when you type in the input? Press to check.</summary>

The typed text is state in `Page`. When `Page` draws again, every child draws again too, even rows that did not change. The Profiler shows it: 200 rows, about 215 ms. A frame has about 16 ms, so typing feels stuck.

</details>

> **Remember:** the Profiler tells you which components drew and how long they took. Fix what it shows, not what you guess.

<details class="more"><summary>📖 More detail: DevTools, and the measurement</summary>

In the browser, open **React DevTools, Profiler tab**, press record, type once, stop. Each bar is a component. Gray means it did not draw. The tick box "Highlight updates when components render" flashes every drawing component.

`<Profiler>` gives `onRender(id, phase, actualDuration, baseDuration, startTime, commitTime)`. It is turned off in production builds unless you use a special profiling build.

The numbers above: React 19.3.1 in jsdom, 200 rows, each row busy for 1 ms (checked 2026-12-05). Your laptop will differ. The **ratio** is the lesson.

Source: [Profiler](https://react.dev/reference/react/Profiler), opened 2026-12-05.

</details>

## 3. Skip draws: memo needs stable props

`memo` tells React: "skip this component if its props are the same as last time". But "the same" is checked with `Object.is`, like in lesson [10](10-context.md).

```jsx
const Row = memo(function Row(
  { item, onPick }) { ... });

// in Page:
const onPick = useCallback(
  (id) => pick(id), []);
```

| Rows | `onPick` | Rows drawn per key press |
|---|---|---|
| no `memo` | any | 200 |
| `memo` | new function each draw | **200** |
| `memo` | `useCallback` | 0 |

<details class="guess"><summary>🤔 Guess: why does `memo` with an inline function still draw all 200? Press to check.</summary>

An inline `(id) => pick(id)` is a **new function** each time `Page` draws. `Object.is` says the prop changed. So `memo` draws the row anyway. `memo` only works when **every** prop is the same: wrap functions in `useCallback` and objects in `useMemo`.

</details>

> **Remember:** `memo` skips a draw only if every prop is the same by `Object.is`. One new function or object breaks it.

<details class="more"><summary>📖 More detail: when memo is worth it</summary>

react.dev: `memo` helps when a component "re-renders often with the same exact props, and its re-rendering logic is expensive". In other cases there is "no benefit", and also "no significant harm".

Other ways to skip draws, with no `memo`:

- **Move state down.** Put the input and its state in a small `SearchBox` component. Then typing draws only `SearchBox`.
- **Pass children.** Lesson [10](10-context.md), card 6: elements passed as `children` are skipped when the parent draws.

Source: [memo](https://react.dev/reference/react/memo), "Should you add memo everywhere?", opened 2026-12-05.

</details>

## 4. React Compiler does card 3 for you

React Compiler is a build step. It adds the caching of `memo`, `useMemo` and `useCallback` to your code for you.

| The same page, no `memo` and no `useCallback` written | Rows drawn per key press |
|---|---|
| built without the compiler | 200 |
| built with `babel-plugin-react-compiler` 1.0.0 | **0** |

<details class="guess"><summary>🤔 Guess: with the compiler on, do you still need to measure? Press to check.</summary>

Yes. The compiler removes wasted draws. It does not fix a slow calculation on the first draw, 10,000 rows in the page, or a big bundle. Those are cards 5 to 7.

</details>

> **Remember:** React Compiler adds `memo` and `useCallback` caching at build time. It only works on code that follows the Rules of React.

<details class="more"><summary>📖 More detail: what I saw, and the rules</summary>

The react.dev `memo` page: "When you enable React Compiler, you typically don't need `React.memo` anymore." The compiler is now stable.

In my first try, the component changed an outside object while drawing. That breaks the Rules of React, and the compiled page still drew all 200 rows. After I moved that change into an effect, it drew 0. So code that breaks the rules gets no help. The ESLint plugin `eslint-plugin-react-hooks` warns about these rules.

Checked on 2026-12-05 with React 19.3.1 and babel-plugin-react-compiler 1.0.0.

Source: [React Compiler introduction](https://react.dev/learn/react-compiler/introduction), opened 2026-12-05.

</details>

## 5. Cache a slow calculation: useMemo

Some work is slow on its own, like filtering a big list. `useMemo` keeps the result and runs the work again only when its inputs change.

```jsx
const visible = useMemo(
  () => users.filter(match),
  [users, query]
);
```

| Items filtered | Time per filter |
|---|---|
| 100 | about 0.01 ms |
| 10,000 | about 0.16 ms |
| 100,000 | about 1.4 ms |

<details class="guess"><summary>🤔 Guess: is filtering 100 items worth a useMemo? Press to check.</summary>

**No.** 0.01 ms is nothing. react.dev gives a rule of thumb: measure with `console.time`, and memoize when it adds up to about **1 ms or more**. In the table, that is around 100,000 items.

</details>

> **Remember:** use `useMemo` for work that takes about 1 ms or more. Measure it with `console.time` first.

<details class="more"><summary>📖 More detail: what useMemo cannot do</summary>

- "`useMemo` won't make the *first* render faster." It only helps on later draws.
- If the inputs change every draw (a new array each time), it runs every time and only adds cost.
- react.dev: "unless you're creating or looping over thousands of objects, it's probably not expensive."

The times above: Node 26 on a laptop, each filter run 20 times and averaged (checked 2026-12-05). A phone is several times slower.

Source: [useMemo](https://react.dev/reference/react/useMemo), "How to tell if a calculation is expensive?", opened 2026-12-05.

</details>

## 6. Too many rows: draw only what you see

A list of 10,000 rows puts 10,000 elements in the page. The screen shows maybe 15. **Virtualization** draws only those, plus a few extra, and swaps them as you scroll.

```mermaid
graph TB
    A["10,000 items in data"] --> B["window 600 px high<br/>row 40 px"]
    B --> C["15 rows fit<br/>plus a few extra"]
    C --> D["18 rows in the page"]
```

| How you draw 10,000 rows | Row elements in the page |
|---|---|
| `items.map` | 10,000 |
| react-window `List` | 18 |

<details class="guess"><summary>🤔 Guess: where does 18 come from? Press to check.</summary>

600 px divided by 40 px per row is **15** visible rows. react-window adds a few rows outside the window (overscan) so a fast scroll does not show blank space. Measured with react-window 2.5.4.

</details>

> **Remember:** for long lists, draw only the visible rows. Fewer elements means a faster first draw and less memory.

<details class="more"><summary>📖 More detail: the code, and the cost</summary>

```jsx
import { List } from "react-window";

function Row({ index, style }) {
  return <div style={style}>
    row {index}</div>;
}

<List rowComponent={Row}
  rowCount={10000} rowHeight={40}
  rowProps={{}} />
```

The cost: the browser's find in page (Ctrl+F) cannot find rows that are not drawn. Rows of different heights need extra work (`useDynamicRowHeight`). For a list of 50 items, do not bother.

React Native has this built in: `FlatList` (lesson [RN 04](../react-native/04-lists-and-flatlist.md)).

Source: [react-window README](https://github.com/bvaughn/react-window), opened 2026-12-05.

</details>

## 7. Too much code at the start: lazy

A dashboard has a heavy chart that only shows when you press "Show chart". Why make every user download it at the start?

```jsx
const Chart = lazy(() =>
  import("./Chart"));

{show && (
  <Suspense fallback={<Spinner />}>
    <Chart />
  </Suspense>
)}
```

```mermaid
graph TB
    A["Page loads<br/>chart code not loaded"] -->|press Show chart| B["Suspense shows Spinner<br/>chart code downloads"]
    B --> C["Chart shows"]
```

<details class="guess"><summary>🤔 Guess: the user never presses the button. How many times does the chart code load? Press to check.</summary>

**Zero.** `lazy` loads the code "until it is rendered for the first time". Measured: 0 loads before the press. After the press the page showed `loading`, then `chart`, with 1 load.

</details>

> **Remember:** `lazy` plus `Suspense` loads a component's code only when it first shows. Use it for big parts most users do not open.

<details class="more"><summary>📖 More detail: the rules</summary>

- Call `lazy` **outside** your components. Inside, it makes a new component each draw and loses its state.
- The file must have a **default** export.
- In Next.js, pages are already split by route. Use `next/dynamic` or `lazy` for big parts inside a page.

Source: [lazy](https://react.dev/reference/react/lazy), opened 2026-12-05.

</details>

## 8. Typing feels stuck: useDeferredValue

Sometimes the list is slow and you cannot make it fast. Then make the **input** stay fast, and let the list catch up.

```jsx
const [query, setQuery] = useState("");
const deferred =
  useDeferredValue(query);
// the input uses query
// the slow list uses deferred
<SlowList text={deferred} />
```

<details class="guess"><summary>🤔 Guess: what does the user see while typing fast? Press to check.</summary>

The input shows every letter at once. The list shows the old results for a moment, then catches up. React draws the list with the new text in the background, and drops that work if you type again. The `SlowList` must be wrapped in `memo`, or it draws with the input anyway.

</details>

> **Remember:** `useDeferredValue` keeps the input fast and lets a slow part lag behind, then catch up.

<details class="more"><summary>📖 More detail: not measured here</summary>

This card comes from the react.dev page, not from my own run: jsdom has no real screen, so I could not time how typing feels. The docs example uses 250 items that each take 1 ms. Try it in the editable sandbox on that page.

`useTransition` is the related tool when **you** start the slow update (for example, switching a tab).

Source: [useDeferredValue](https://react.dev/reference/react/useDeferredValue), opened 2026-12-05.

</details>

## 9. Mistake: memo on everything, without measuring

```jsx
const Title = memo(({ text }) =>
  <h1>{text}</h1>);
const total = useMemo(
  () => a + b, [a, b]);
```

<details class="guess"><summary>🤔 Guess: what is wrong with this code? Press to check.</summary>

Both are too cheap to be worth it. Drawing an `h1` and adding two numbers take almost nothing. Each `memo` and `useMemo` adds a comparison, memory and harder to read code. Measure, and add them only where the Profiler shows a real cost. Or turn on React Compiler and remove most of them.

</details>

> **Remember:** caching cheap work only adds cost. Add `memo` and `useMemo` where the Profiler shows a real problem.

## 10. Why it matters and what it costs

- **Without it:** typing lags, scrolling stutters, and the first page shows late. Users leave.
- **With it:** the Profiler points to the cause, and one small fix often removes most of the cost (215 ms to 3 ms above).
- **The cost:** every cache uses memory and comparisons, virtual lists break find in page, and lazy parts show a spinner first. Wrong fixes make code harder to read and no faster.

## 11. Watch and play

Each link was opened on 2026-12-05. For the videos I checked only the title and channel, not the whole video.

- **Play with it:** [Step page: one key press, 200 rows](visuals/13-one-key-press.html) - guess how many rows draw in each tab.
- **Video:** [Performance Optimization in React (React.memo, useMemo & useCallback)](https://www.youtube.com/watch?v=4bFy7DzklyE) Raul Terhes - the three tools, with examples.
- **Video:** [React's New Compiler Replaces useMemo & useCallback](https://www.youtube.com/watch?v=ej4BRgoqwDU) Thapa Technical - what the compiler does.
- **Read:** [memo](https://react.dev/reference/react/memo) - "Should you add memo everywhere?".
- **Read:** [useDeferredValue](https://react.dev/reference/react/useDeferredValue) - the slow list example you can edit.
- **Read:** [Performance guide](../system-design/performance-optimization-web-mobile-backend.md) - Core Web Vitals and the whole web, mobile and backend picture.

## 12. Practice

**A. Predict the output** (write your answer before opening)

```jsx
const Row = memo(function Row(
  { item, style }) { ... });

// in Page, which has a search input:
{items.map((it) => (
  <Row key={it.id} item={it}
    style={{ padding: 8 }} />
))}
```

You type one letter. How many rows draw again?

<details><summary>Answer</summary>

**All of them.** `style={{ padding: 8 }}` is a new object each draw, so `memo` sees a changed prop. Move the style object outside the component (`const rowStyle = { padding: 8 }`), and the rows skip.

</details>

**B. Fix the bug**

The product page is slow to type in. The Profiler shows `ProductGrid` (500 cards) drawing on every key press.

```jsx
function ProductPage({ products }) {
  const [q, setQ] = useState("");
  return (
    <>
      <input value={q}
        onChange={(e) => setQ(e.target.value)} />
      <ProductGrid products={products} />
    </>
  );
}
```

<details><summary>Answer</summary>

`ProductGrid` does not use `q`, but it draws because `ProductPage` holds the typing state. Move the state down into its own component:

```jsx
function SearchBox() {
  const [q, setQ] = useState("");
  return <input value={q}
    onChange={(e) => setQ(e.target.value)} />;
}
function ProductPage({ products }) {
  return (
    <>
      <SearchBox />
      <ProductGrid products={products} />
    </>
  );
}
```

No `memo` needed. If the grid must filter by `q`, wrap the grid in `memo` and use `useDeferredValue(q)`.

</details>

**C. Write it yourself**

Open [practice/13-memo-tools.js](practice/13-memo-tools.js). It is plain JavaScript. You write:

1. `shallowEqual(a, b)`: the check `memo` uses. Same keys, and each value the same by `Object.is`.
2. `memoOne(fn)`: like `useMemo` with one slot. It runs `fn` again only when the arguments change by `Object.is`.
3. `visibleRange(scrollTop, viewHeight, rowHeight, rowCount, overscan)`: the first and last row index a virtual list should draw.

Run `node --test learn/react/practice/13-memo-tools.test.js`. It fails at first. Make it pass.

<details><summary>One possible answer</summary>

```js
function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(
    (k) => Object.hasOwn(b, k) && Object.is(a[k], b[k])
  );
}

function memoOne(fn) {
  let lastArgs = null;
  let lastResult;
  return (...args) => {
    const same =
      lastArgs !== null &&
      lastArgs.length === args.length &&
      args.every((a, i) => Object.is(a, lastArgs[i]));
    if (!same) {
      lastResult = fn(...args);
      lastArgs = args;
    }
    return lastResult;
  };
}

function visibleRange(scrollTop, viewHeight, rowHeight, rowCount, overscan) {
  if (rowCount === 0) return { first: 0, last: -1 };
  const firstSeen = Math.floor(scrollTop / rowHeight);
  const lastSeen = Math.ceil((scrollTop + viewHeight) / rowHeight) - 1;
  return {
    first: Math.max(0, firstSeen - overscan),
    last: Math.min(rowCount - 1, lastSeen + overscan),
  };
}
```

Checked: the tests fail on the stub (14 of 14) and pass with this answer (14 of 14).

</details>

## 13. Interview question

**Q:** A React page feels slow. How do you find and fix the problem?

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** "slow" has several causes: too many draws, a slow calculation, too many elements, or too much code at the start. Each needs a different fix, so I measure first.
2. **How it works:** I record with the React DevTools Profiler and look for components that draw often or take long. Too many draws: move state down, pass children, or use `memo` with stable props (`useCallback`, `useMemo`), or turn on React Compiler. A slow calculation over about 1 ms: `useMemo`. Thousands of rows: virtualization with react-window. Big code most users do not need: `lazy` with `Suspense`. A slow list I cannot speed up: `useDeferredValue` keeps typing smooth.
3. **Tradeoff:** every cache costs memory and comparisons, and one unstable prop silently breaks `memo`. Virtual lists break find in page. So I fix only what I measured, and measure again after.
4. **My example:** an idea, not a fact about my projects: in an admin CMS like DBO's, a table of thousands of records is the place for virtualization and `useDeferredValue` on its search box. I will replace this with a real case after I check my code.

</details>

## 14. Explain it back

Close this file. Explain how you make a slow React page fast, in 4 parts (problem, how, tradeoff, my example). Draw card 1's picture from memory. Then write your best version below and run `/explain-check react performance` or ask the `explain-coach` agent to review it.

### My explanation

<write here>

### Coach feedback

<the explain-coach agent writes here>

## 15. Review questions (day 1, 3, 7, 21)

1. Why should you measure before you add `memo`?
2. A row is in `memo`, but it still draws on every key press. Name two likely causes.
3. When is `useMemo` worth it, and how do you check?
4. Draw card 1 from memory: the four kinds of slowness and their fixes.

<details><summary>Answers</summary>

1. Each fix answers one kind of slowness and has a cost. Without measuring you may fix the wrong thing and only add cost.
2. A new function prop (no `useCallback`) or a new object prop, like an inline `style={{}}`. Also a context it reads that changed.
3. When the work takes about 1 ms or more. Wrap it in `console.time` and `console.timeEnd`, or look at the Profiler.
4. Too many draws: skip draws with memo or React Compiler. Slow calculation: `useMemo`. Too many rows: virtualization. Too much code at start: `lazy`.

</details>

## 16. Go deeper (optional)

Open these when you are ready. None of them is needed for the cards above.

<details><summary>Web Vitals, React Native, versions</summary>

- **Core Web Vitals:** Google measures LCP (first big content), INP (how fast a tap answers) and CLS (things jumping). The [performance guide](../system-design/performance-optimization-web-mobile-backend.md) has the numbers and tools.
- **Server Components** (lesson [16](16-server-and-client-components.md)) send no JavaScript for server parts. That is often the biggest win for the first load in Next.js.
- **React Native:** the same rules apply, plus a frame budget on two threads. See [RN 10, Performance on mobile](../react-native/10-performance-on-mobile.md) and [RN 25, Performance coding](../react-native/25-performance-coding.md).
- **Versions:** checked on 2026-12-05 with React 19.3.1, babel-plugin-react-compiler 1.0.0, react-window 2.5.4 and jsdom 31.0.1, without Strict Mode.
- **Another video:** [STOP Using React.memo](https://www.youtube.com/watch?v=N_4IjS8xOU4) Prin Keerasuntonpong. The "move state down" and "pass children" ideas. Title and channel checked only.

</details>

## Connected lessons

- [Rendering and reconciliation](03-rendering-and-reconciliation.md) - what a draw is, and why a parent's draw draws its children.
- [Context](10-context.md) - the other way a component draws again, and how to limit it.
- [State management choices](12-state-management-choices.md) - putting state in the right place removes many slow draws.
- [RN 25, Performance coding](../react-native/25-performance-coding.md) - the same tools on a phone list.
- [The React interview guide](react-js-frontend-interview-guide.md) - sections 2.10 and 3.1.
