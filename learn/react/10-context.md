# 10. Context

> **Subject:** React · **Lesson:** 10 · **Made:** 2026-12-05 · **Status:** ready
>
> **You will be able to:** say what problem Context solves, which components draw again when its value changes, and when to pick props, children, Context or a store like Zustand instead.
>
> **Before this:** [Custom hooks](09-custom-hooks.md) · **Next:** [Data fetching](11-data-fetching.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 25 minutes for the cards.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- Prop drilling passes a value through layers that do not use it. Context lets a deep component read it directly.
- The pain of drilling is the carrying. Every layer must take, name and pass a prop it never uses.
- Before Context, try passing the finished component down as `children`. The middle layers then never touch the data.
- Make it with `createContext`, give it with a provider, read it with `useContext`. With no provider above, you get the default.
- A new context value makes every reader below draw again, even inside `memo`. React compares the values with `Object.is`.
- Put the state in a small provider component that takes `children`. Then a change draws only the provider and the readers.
- An object or function made inline in the provider is new every draw. Wrap it in `useMemo` and `useCallback`, or let React Compiler do it.
- Context has no way to pick one field. Split it by what changes together, or move fast changing data to a store.
- Server data goes in React Query or Apollo, rarely changing app wide values in Context, and shared state that changes often in a store with selectors.
<!-- quick-summary:end -->

## 1. The idea: a note passed by hand, or a radio

You want to tell the last person in a row of five your name.

- **By hand:** you pass a note to person 1, who passes it to 2, then 3, then 4. Persons 1 to 3 never read it. They only carry it.
- **By radio:** you broadcast once. Anyone who turns on the radio hears it. The others do nothing.

```mermaid
graph TB
    A["App has user"] -->|user| B["Layout carries it"]
    B -->|user| C["Header carries it"]
    C -->|user| D["Avatar reads it"]
    D ~~~ E["App broadcasts user"]
    E -.->|radio| F["Avatar tunes in"]
```

Notice: the top is **prop drilling**. The bottom is **Context**. Layout and Header are gone from the bottom path. That is the whole point.

<details class="guess"><summary>🤔 Guess: with the radio, who gets the news when the name changes? Press to check.</summary>

Only the components that tuned in. In React, "tuning in" is calling `useContext`. Cards 5 and 6 show the exact list, measured in real React.

</details>

> **Remember:** prop drilling passes a value through layers that do not use it. Context lets a deep component read it directly.

<details class="more"><summary>📖 More detail: the four new words</summary>

- **Prop drilling:** passing a prop down through components that only carry it.
- **Context:** a value you put at one place in the tree, so every component below can read it.
- **Provider:** the component that puts the value in. Everything inside it can read it.
- **Selector:** a small function like `(s) => s.cart` that picks one piece out of a bigger store. Card 9 uses it.

"Draw again" is what lesson [03](03-rendering-and-reconciliation.md) calls a render. The interview word is **re-render**.

</details>

## 2. The problem: prop drilling

`Avatar` needs the user. `Layout` and `Header` do not. They still have to take `user` and hand it down.

```jsx
function App() {
  const [user, setUser] = useState("Ann");
  return (
    <>
      <Layout user={user} />
      <Sidebar />
    </>
  );
}
function Layout({ user }) {
  return <Header user={user} />;
}
function Header({ user }) {
  return <Avatar user={user} />;
}
```

<details class="guess"><summary>🤔 Guess: the user changes to Ben. Which of Layout, Header, Avatar and Sidebar draw again? Press to check.</summary>

**All four, once each.** The state lives in `App`. When `App` draws again, every child of `App` draws again, even `Sidebar`, which never saw `user`.

</details>

> **Remember:** the pain of drilling is the carrying. Every layer must take, name and pass a prop it never uses.

<details class="more"><summary>📖 More detail: what I measured, and the real cost</summary>

I counted draws in real React 19.3.1 with jsdom (checked 2026-12-05). After `setUser("Ben")`:

| Component | Draws |
|---|---|
| Layout | 1 |
| Header | 1 |
| Avatar | 1 |
| Sidebar | 1 |

The many draws come from **where the state lives**, not from drilling. Card 6 shows this. The real cost of drilling is in your editor:

- Rename `user` to `currentUser`, and you edit every layer.
- Move `Avatar` somewhere else, and you rewire the chain.
- Three or four layers is normal. It hurts at five or more, or when many values travel together.

</details>

## 3. Try this first: pass the JSX down

Before Context, react.dev says to try two things: pass props, or pass JSX as `children`. The second often removes the drilling for free.

```jsx
function App() {
  const [user] = useState("Ann");
  return (
    <Layout>
      <Avatar user={user} />
    </Layout>
  );
}
function Layout({ children }) {
  return <header>{children}</header>;
}
```

```mermaid
graph TB
    A["App builds Avatar with user"] -->|children| B["Layout places it"]
    B --> C["Avatar shows Ann"]
```

Notice: `Layout` never sees `user`. It only decides where `Avatar` goes.

<details class="guess"><summary>🤔 Guess: does this work if Avatar sits five layers deep? Press to check.</summary>

Yes, if each layer takes `children` (or a prop like `avatar`) and places it. It stops working when a middle layer must **read** the value too. Then Context is the next step.

</details>

> **Remember:** before Context, try passing the finished component down as `children`. The middle layers then never touch the data.

<details class="more"><summary>📖 More detail: the docs' order</summary>

The react.dev page "Passing Data Deeply with Context" has a section "Before you use context". It lists two steps: "Start by passing props", then "Extract components and pass JSX as children to them". Interviewers like it when you do not jump straight to Context.

Source: [Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context), opened 2026-12-05.

</details>

## 4. Context in three steps: make, give, read

```mermaid
graph TB
    A["1 make it<br/>createContext with a default"] --> B["2 give it<br/>wrap the tree in a provider"]
    B --> C["3 read it<br/>useContext in any child"]
```

```jsx
// 1. make it, outside any component
const UserContext =
  createContext("nobody");

// 2. give it
<UserContext value={user}>
  <Layout />
</UserContext>

// 3. read it, anywhere below
function Avatar() {
  const user = useContext(UserContext);
  return <b>{user}</b>;
}
```

Notice: `Layout` and `Header` lost their `user` prop. Only `Avatar` mentions it.

<details class="guess"><summary>🤔 Guess: you draw Avatar with no provider above it. What does it show? Press to check.</summary>

**`nobody`**, the default you gave to `createContext`. React looks up the tree for the closest provider. If it finds none, it uses the default. Measured in React 19.3.1.

</details>

> **Remember:** make it with `createContext`, give it with a provider, read it with `useContext`. With no provider above, you get the default.

<details class="more"><summary>📖 More detail: React 19 syntax, and the closest provider</summary>

- **React 19:** you write `<UserContext value={...}>` directly. Before React 19 it was `<UserContext.Provider value={...}>`. The createContext page now calls `.Provider` the legacy way. It still works. You will see it in older code and in many tutorials.
- **Closest provider wins.** Put a second provider deeper, and everything below that one reads the inner value.
- **Not your own provider.** `useContext` only looks at providers **above** the component. A provider that the same component returns does not count. I checked this: the component read `nobody`.

Sources: [useContext](https://react.dev/reference/react/useContext) and [createContext](https://react.dev/reference/react/createContext), opened 2026-12-05.

</details>

## 5. Who draws again when the value changes

When the provider gets a new value, React finds **every component below that reads this context**. Each one draws again. React compares old and new with `Object.is`. If they are the same, nobody draws.

| What happened to the value | Do the readers draw again? |
|---|---|
| `"Ann"` becomes `"Ben"` | yes |
| `"Ann"` set to `"Ann"` again | no |
| a new object with the same fields | **yes** |
| the same object as before | no |

<details class="guess"><summary>🤔 Guess: Avatar is wrapped in `memo`. The context value changes. Does Avatar draw again? Press to check.</summary>

**Yes.** `memo` only checks the props from the parent. Context is a separate door. The docs say skipping with `memo` "does not prevent the children receiving fresh context values". Measured: 1 draw.

</details>

> **Remember:** a new context value makes every reader below draw again, even inside `memo`. React compares the values with `Object.is`.

<details class="more"><summary>📖 More detail: Object.is in one minute</summary>

`Object.is` is almost the same as `===`:

```js
Object.is("Ann", "Ann");
// true
Object.is({ a: 1 }, { a: 1 });
// false: two different objects
const o = { a: 1 };
Object.is(o, o);
// true: the same object
```

Two objects with the same fields are still two objects. That is the root of mistake 1 in card 7.

</details>

## 6. Where the state lives decides who else draws

Card 4 put the state in `App`. So when the user changes, `App` draws again, and so does everything inside it. Context did not save `Layout` or `Header`.

The fix: move the state into its own provider component that takes `children`.

```mermaid
graph TB
    A["App has state<br/>draws"] --> B["Layout draws"]
    B --> C["Header draws"]
    C --> D["Avatar draws"]
    D ~~~ E["UserProvider<br/>has state, draws"]
    E -.-> F["Layout skipped<br/>same children"]
    F --> G["Header skipped"]
    G --> H["Avatar reads<br/>draws"]
```

Notice: top is state in `App`. Bottom is state in `UserProvider`. The same three components, but only the reader draws.

```jsx
function UserProvider({ children }) {
  const [user, setUser] =
    useState("Ann");
  return (
    <UserContext value={user}>
      {children}
    </UserContext>
  );
}
```

| Setup | Draw again after `setUser("Ben")` |
|---|---|
| state in App, provider in App | Layout, Header, Avatar |
| state in UserProvider with children | UserProvider, Avatar |

<details class="guess"><summary>🤔 Guess: why do Layout and Header skip in the second setup? Press to check.</summary>

`App` built `<Layout />` and passed it in as `children`. `App` did not draw again, so `children` is the same element as before. React skips it. Only the readers of the context, deep inside, draw again.

</details>

> **Remember:** put the state in a small provider component that takes `children`. Then a change draws only the provider and the readers.

<details class="more"><summary>📖 More detail: step by step, and the measurement</summary>

| Step | What React does |
|---|---|
| 1 | `setUser("Ben")` runs inside `UserProvider` |
| 2 | React draws `UserProvider` again |
| 3 | `children` is the same element that `App` made earlier, so React skips Layout and Header |
| 4 | The provider value changed from `"Ann"` to `"Ben"` |
| 5 | React finds readers below: Avatar. It draws Avatar again |

Measured in React 19.3.1 (checked 2026-12-05): state in App drew Layout, Header and Avatar once each. State in UserProvider drew UserProvider and Avatar only. App, Layout and Header: 0.

**Step through it yourself:** [who draws again](visuals/10-who-draws-again.html). Five tabs: drilling, Context with state in App, a provider with children, one big context, split contexts.

</details>

## 7. Mistake 1: a new object every draw

You put a user and a logout function in one value. It looks fine.

```jsx
<AuthContext
  value={{ user, logout }}>
  {children}
</AuthContext>
```

The problem: `{ user, logout }` makes a **new object** every time this component draws. `Object.is` says "changed". Every reader draws again, even when `user` did not change.

<details class="guess"><summary>🤔 Guess: the provider draws again for an unrelated reason, a counter. A reader in `memo` reads only `user`. Does it draw again? Press to check.</summary>

**Yes, once.** The object is new, so React treats it as a new value. Wrap it in `useMemo` and the reader draws 0 times:

```jsx
const value = useMemo(
  () => ({ user, logout }),
  [user]
);
```

Make `logout` stable with `useCallback`, or React makes a new function each draw. Measured in React 19.3.1: 1 draw without `useMemo`, 0 with it.

</details>

> **Remember:** an object or function made inline in the provider is new every draw. Wrap it in `useMemo` and `useCallback`, or let React Compiler do it.

<details class="more"><summary>📖 More detail: React Compiler does this for you</summary>

React Compiler is a build step that adds this caching for you. It is now stable. I ran the same inline `value={{ user, logout() {} }}` code through `babel-plugin-react-compiler` 1.0.0 (checked 2026-12-05). The compiled code only builds a new object when `user` changes. The reader drew **0** times after the counter changed, with no `useMemo` written by hand.

So with the compiler on, mistake 1 mostly goes away. Mistake 2 (next card) does not. There the value really did change.

Sources: [useContext, "Optimizing re-renders when passing objects and functions"](https://react.dev/reference/react/useContext) and [React Compiler introduction](https://react.dev/learn/react-compiler/introduction), opened 2026-12-05.

</details>

## 8. Mistake 2: one big context for everything

You put the theme and the cart count in one context.

```mermaid
graph TB
    A["cart goes 0 to 1"] --> B["AppContext<br/>new value"]
    B --> C["CartBadge draws<br/>needed"]
    C --> D["ThemeButton draws too<br/>wasted"]
```

The problem: a reader cannot say "I only care about theme". Any change to the value draws **every** reader.

<details class="guess"><summary>🤔 Guess: how do you stop ThemeButton from drawing when the cart changes? Press to check.</summary>

**Split the context in two:** a `ThemeContext` and a `CartContext`. ThemeButton reads only the theme. Measured in React 19.3.1 after adding to the cart:

| Setup | ThemeButton | CartBadge |
|---|---|---|
| one AppContext | 1 | 1 |
| ThemeContext + CartContext | 0 | 1 |

</details>

> **Remember:** Context has no way to pick one field. Split it by what changes together, or move fast changing data to a store.

<details class="more"><summary>📖 More detail: how to split</summary>

Group values by **how often they change**:

- Rarely: theme, language, the signed in user. One context each, or together.
- Often: cart count, form fields, a timer, mouse position. Keep these out of a shared context.

A common split is the **value** and the **setter**. The setter function never changes, so components that only call it never draw again.

`memo` does not help here, and React Compiler does not either. The value really changed.

</details>

## 9. Which tool for which state

Context is a delivery tool, not a state manager. Pick by the kind of state first.

| Tool | Who draws again | Cost | Pick it for |
|---|---|---|---|
| props | the parent's subtree | carrying through layers | data 1 to 3 layers down |
| children | only what changed | layout must take children | middle layers that only place things |
| Context | every reader below | no picking one field | rarely changing, app wide values |
| Zustand | only readers of the picked piece | a small library | shared state that changes often |
| React Query or Apollo | readers of that query | a library and cache rules | data from your server |
| URL | the page | only text | filters, tabs, page number |

<details class="guess"><summary>🤔 Guess: a Zustand store has theme and cart. CartBadge picks `(s) => s.cart`. Cart changes. Does ThemeButton draw? Press to check.</summary>

**No.** Each component picks its piece with a selector. Zustand only draws a component when its piece changes. Measured with Zustand 5.1.0: CartBadge 1, ThemeButton 0, App 0. No provider was needed.

</details>

> **Remember:** server data goes in React Query or Apollo, rarely changing app wide values in Context, and shared state that changes often in a store with selectors.

<details class="more"><summary>📖 More detail: which one for which situation</summary>

| Situation | Pick |
|---|---|
| dark mode, language | Context |
| the signed in user | Context, or your auth library |
| a cart badge that updates often | Zustand |
| a list of orders from the API | React Query, or Apollo with GraphQL |
| the search filter on a list page | the URL |
| one form's fields | local `useState` in the form |

Zustand's README says "no providers are needed". Its selectors are the "pick one field" that Context lacks. Redux Toolkit works the same way with `useSelector`, with more structure.

Source: [Zustand README](https://github.com/pmndrs/zustand), opened 2026-12-05.

</details>

## 10. Why it matters and what it costs

- **Without it:** you drill props through many layers, and every rename touches them all.
- **With it:** any deep component reads the value in one line. React ships it, with no library.
- **The cost:** every reader draws again on any change, even in `memo`. Inline objects make this worse. It also hides where data comes from, and a component that reads it needs a provider in its tests.

## 11. Watch and play

Each link was opened on 2026-12-05. For the videos I checked only the title and channel, not the whole video.

- **Play with it:** [Step page: who draws again](visuals/10-who-draws-again.html) - guess before each tab, then press Next.
- **Video:** [React Context Has Changed (v19 Full Tutorial)](https://www.youtube.com/watch?v=3WLVsxlVTxk) Coding in Flow - the React 19 syntax and `use()`.
- **Video:** [Learn React Hooks: useContext - Simply Explained!](https://www.youtube.com/watch?v=HYKDUF8X3qI) Cosden Solutions - the three steps, slowly.
- **Video:** [Learn useContext In 13 Minutes](https://www.youtube.com/watch?v=5LrDIWkK_Bc) Web Dev Simplified - drilling first, then Context.
- **Read:** [Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context) - "Before you use context", then the editable examples.
- **Read:** [useContext](https://react.dev/reference/react/useContext) - "Optimizing re-renders when passing objects and functions".

## 12. Practice

**A. Predict the output** (write your answer before opening)

```jsx
const Reader = memo(function Reader() {
  console.log("Reader draws");
  return useContext(ThemeContext);
});
function App() {
  const [n, setN] = useState(0);
  return (
    <ThemeContext value="dark">
      <Reader />
      <button onClick={() => setN(n + 1)}>
        +1
      </button>
    </ThemeContext>
  );
}
```

You press the button once. Does `Reader draws` print again?

<details><summary>Answer</summary>

**No.** The value is the text `"dark"` both times, so `Object.is` says "same". `Reader` gets no props, so `memo` skips it too. If the value were `{ theme: "dark" }` written inline, it would print again: a new object each draw.

</details>

**B. Fix the bug**

Users say the theme toggle in the header feels slow while they type in the checkout form. The profiler shows the header draws on every key press.

```jsx
<AppContext value={{
  theme, setTheme,
  form, setForm,
}}>
  {children}
</AppContext>
```

<details><summary>Answer</summary>

Two problems. The form text changes on every key, and it shares one context with the theme. And the value is a new object every draw. Split it, and keep the form out of shared state:

```jsx
const themeValue = useMemo(
  () => ({ theme, setTheme }),
  [theme]
);
<ThemeContext value={themeValue}>
  {children}
</ThemeContext>
```

Keep `form` in `useState` inside the form itself. If other screens need it, use a store with selectors.

</details>

**C. Write it yourself**

Open [practice/10-tiny-context.js](practice/10-tiny-context.js). It is plain JavaScript, with no React. You write two small functions that do what React does:

1. `createContext`, `provide` and `read`: a value with a default, where the closest `provide` wins.
2. `whoDrawsAgain(components, before, after)`: the names of the components that read a context whose value changed by `Object.is`.

Run `node --test learn/react/practice/10-tiny-context.test.js`. It fails at first. Make it pass.

<details><summary>One possible answer</summary>

```js
function createContext(defaultValue) {
  return { stack: [defaultValue] };
}

function provide(ctx, value, fn) {
  ctx.stack.push(value);
  try {
    return fn();
  } finally {
    ctx.stack.pop();
  }
}

function read(ctx) {
  return ctx.stack[ctx.stack.length - 1];
}

function whoDrawsAgain(components, before, after) {
  return components
    .filter((c) =>
      c.reads.some(
        (name) => !Object.is(before[name], after[name])
      )
    )
    .map((c) => c.name);
}
```

Checked: the tests fail on the stub (14 of 14) and pass with this answer (14 of 14).

</details>

## 13. Interview question

**Q:** When would you use Context, and when a state library? What does Context cost for performance?

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** prop drilling. A value passes through layers that do not use it. First I try passing JSX as children, which often removes it.
2. **How it works:** a provider puts a value in the tree. Any component below reads it with `useContext`. When the value changes, React compares it with `Object.is` and draws again every reader below, even inside `memo`.
3. **Tradeoff:** Context has no selectors. A change to any field draws every reader. So I use it for values that rarely change, like theme or the signed in user. I keep the value stable with `useMemo` or React Compiler, and split contexts by how often they change. Shared state that changes often goes in Zustand or Redux with selectors. Server data goes in React Query or Apollo, not Context.
4. **My example:** an idea, not a fact about my projects: in a React Native store like ZWS, the theme and the signed in customer fit Context, but a cart badge that updates often fits a store with selectors. I will replace this with a real case after I check my code.

</details>

## 14. Explain it back

Close this file. Explain Context to a new junior in 4 parts (problem, how, tradeoff, my example). Draw card 6's picture from memory: which components draw again with the state in App, and with a provider that takes children. Then write your best version below and run `/explain-check context` or ask the `explain-coach` agent to review it.

### My explanation

**Problem:** A value is needed far down the tree. Passing it through every layer makes the middle layers carry it, and a rename means editing all of them.

**How it works:** I make a context with `createContext`. A provider wraps the tree and gives it a value. Any component under the provider reads it with `useContext`. With no provider above, the component gets the default.

**Tradeoff:** The state must be managed in one place. When the value changes, every component that reads it draws again, even inside `memo`. Context cannot pick one field. So rare values, like the signed in user, fit Context. Values that change often, like typed input, need another tool.

**My example:** In Unloan, a global context keeps form values for validation on several screens. I need to check how often those values change: on submit, or on every key press.

### Coach feedback

**Scored by the learn skill, 2026-12-30:**

- **Problem: partly.** "use the state value in many condition" is vague. Say it this way: a value is needed far down the tree, and the middle layers only carry it.
- **Mechanism: mostly right.** Provider, `useContext` and the default are correct. Missing: the redraw rule, and why `children` stops redraws.
- **Tradeoff: vague.** "Manage the state in one place" is not a cost. The cost is that every reader draws again on any change, and Context cannot pick one field.
- **Memorized or vague sentences:** "Context is concept that use to hold data that can be use to many component" is a definition, not the problem. "how we want improve that one" does not say what to do.
- **Example: good.** A real case. Now test it against the tradeoff: how often does that form value change?
- **Code: correct.** `UserContext.Provider` is the older syntax and still works. In React 19 you can write `<UserContext value={user}>`.

**Next time, check:** what happens when `UserProvider` draws again but `App` does not? Which components draw?

## 15. Review questions (day 1, 3, 7, 21)

1. What problem does Context solve, and what should you try before it?
2. A component in `memo` reads a context. The value changes. Does it draw again, and why?
3. Why does `value={{ user }}` cause extra draws, and what are two fixes?
4. Draw the table from card 9 from memory: which tool for server data, for theme, for a fast cart badge, for a filter.

<details><summary>Answers</summary>

1. Prop drilling: passing a value through layers that only carry it. First try passing props, then passing JSX as `children`.
2. Yes. `memo` checks props only. Every reader of the context draws again when the value changes by `Object.is`.
3. The object is new every draw, so `Object.is` says "changed". Fix it with `useMemo` (and `useCallback` for functions), or turn on React Compiler.
4. Server data: React Query or Apollo. Theme: Context. Fast cart badge: Zustand with a selector. Filter: the URL.

</details>

## 16. Go deeper (optional)

Open these when you are ready. None of them is needed for the cards above.

<details><summary>use(), selectors for Context, React Native, versions</summary>

- **`use(Context)`:** React 19 added `use`. It reads a context like `useContext`, but you can call it inside an `if` or a loop. The docs: "Unlike useContext, use can be called within loops and conditional statements like if." See [use](https://react.dev/reference/react/use).
- **Selectors for Context:** React has no built in way to read one field of a context. The library [use-context-selector](https://github.com/dai-shi/use-context-selector) adds one, but it needs its own `createContext`. Most teams pick Zustand instead.
- **The setter in its own context:** put `dispatch` from `useReducer` in a second context. It never changes, so components that only send actions never draw again. See [Scaling Up with Reducer and Context](https://react.dev/learn/scaling-up-with-reducer-and-context).
- **React Native:** Context works the same way. It is plain React, not the DOM. The re-render rules in this lesson apply to your phone screens too. See lesson [RN 10, Performance on mobile](../react-native/10-performance-on-mobile.md).
- **Testing:** a component that reads a context needs a provider around it in the test, or it gets the default.
- **Versions:** checked on 2026-12-05 with React 19.3.1, react-dom 19.3.1, Zustand 5.1.0, babel-plugin-react-compiler 1.0.0 and jsdom 31.0.1, without Strict Mode. Strict Mode draws twice in development, so your own counts may be doubled.
- **Another video:** [React Prop Drilling Explained! (+ Easy Fix with Context API)](https://www.youtube.com/watch?v=5k9xcv6B12A) Code with me. Title and channel checked only.

</details>

## Connected lessons

- [Props and state](02-props-and-state.md) - data down, events up. Context is the long distance version of "data down".
- [Rendering and reconciliation](03-rendering-and-reconciliation.md) - what "draw again" means.
- [useMemo and useCallback](08-usememo-and-usecallback.md) - the tools that keep a context value stable.
- [State management choices](12-state-management-choices.md) - the full comparison of Context, Redux, Zustand and server state.
- [The React interview guide](react-js-frontend-interview-guide.md) - sections 2.8 (prop drilling) and 3.7 (Redux vs Context vs Zustand).
