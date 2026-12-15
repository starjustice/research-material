# 01. Components and JSX

> **Subject:** React · **Lesson:** 01 · **Made:** 2026-12-01 · **Status:** ready
>
> **You will be able to:** say what a line of JSX turns into, and why writing `<Greeting />` does not run the Greeting function.
>
> **Before this:** [React lessons map](README.md) · **Next:** [Props and state](02-props-and-state.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 20 minutes for the cards.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- JSX is not HTML and not a string. The build step rewrites each tag into a plain function call.
- A JSX tag makes a plain object with a type and props. It does not draw anything.
- A component is a normal function. It takes one object of inputs (props) and returns what to draw.
- Writing `<Greeting />` does not run Greeting. React calls the function later, when it reads the object.
- Each JSX rule comes from the function call: one root, closed tags, object keys. Curly braces hold any JavaScript value.
- A function returns one value, so JSX needs one root. Use `<>...</>` to group without an extra tag.
- A capital letter means your component. A small letter means a built-in HTML tag.
<!-- quick-summary:end -->

## 1. The idea: a short note that a helper expands

Look at this line inside a `.js` or `.tsx` file: `<h1>Hi</h1>`. A browser cannot run it. It is a syntax error.

So a helper (the **build step**) rewrites your file **before** it ships. You write a short note. The helper turns it into a proper order slip.

```mermaid
graph TB
    A["You write JSX<br/>an h1 tag with Hi"] -->|build step| B["A function call<br/>createElement h1"]
    B -->|the call runs| C["A plain object<br/>type and props"]
    C -->|React reads it| D["A real h1 on the page"]
```

Notice: the rewrite happens at build time, not while the visitor is on the page.

<details class="guess"><summary>🤔 Guess: is JSX a part of HTML, or a part of JavaScript? Press to check.</summary>

Neither. The docs call it a syntax extension for JavaScript. A build tool rewrites it into normal JavaScript. The browser never sees JSX.

</details>

> **Remember:** JSX is not HTML and not a string. The build step rewrites each tag into a plain function call.

<details class="more"><summary>📖 More detail: the words, and who does the rewrite</summary>

- **JSX:** the HTML-looking text you write inside a JavaScript file.
- **Build step** (interview word: **compiler**): a tool that rewrites your code before it runs. Babel, SWC and TypeScript can all do it. The Next.js docs list SWC as the default compiler for TypeScript and TSX since version 12.
- JSX and React are two separate things. React is a library. JSX is only the way to write calls to it. You could write the calls by hand.

Source: [Writing Markup with JSX](https://react.dev/learn/writing-markup-with-jsx), [TypeScript: TSConfig option jsx](https://www.typescriptlang.org/tsconfig/jsx.html).

</details>

## 2. What a tag makes: an order slip, not the dish

A JSX tag does not make a real tag on the page. It makes an **element**. An element is a plain object that says what you want: a type and some **props** (the inputs of the tag).

| What you write | What you get |
|---|---|
| `<h1 className="big">Hi Ana</h1>` | `{ type: "h1", props: { className: "big", children: "Hi Ana" } }` |

```js
import { createElement } from "react";

const el = createElement(
  "h1",
  { className: "big" },
  "Hi Ana"
);
console.log(el.type, el.props);
// h1 { className: 'big', children: 'Hi Ana' }
```

Notice: the slip is not the dish. The object only describes the tag. React makes the real one later.

<details class="guess"><summary>🤔 Guess: after this code runs, is there an h1 on the page? Press to check.</summary>

No. `createElement` only returns an object. Nothing is drawn until React reads the object.

</details>

> **Remember:** A JSX tag makes a plain object with a type and props. It does not draw anything.

<details class="more"><summary>📖 More detail: element, props, and what else is inside</summary>

- **Element:** a plain object that describes one thing to draw.
- **Props:** the inputs a tag carries, like `className` here. Lesson [02](02-props-and-state.md) goes deep on them. `children` is the stuff between the tags.

A real element in React 19.3.1 also holds `key` and a few private fields for React (such as `$$typeof` and `_owner`). You only need `type` and `props`.

The docs say to treat elements as read-only. In development React freezes them, so a change does nothing useful.

Source: [createElement, react.dev](https://react.dev/reference/react/createElement).

</details>

## 3. A component is a function

You do not want to write every tag again and again. So you put tags in a function and give it a name. That function is a **component**.

```mermaid
graph TB
    A["Inputs called props<br/>name is Ana"] --> B["Function Greeting"]
    B --> C["One element<br/>h1 with Hi Ana"]
```

```jsx
function Greeting({ name }) {
  return <h1>Hi {name}</h1>;
}
// used like a tag
<Greeting name="Ana" />
```

Notice: the tag's attributes arrive as the function's one argument, an object. The function returns JSX.

<details class="guess"><summary>🤔 Guess: you write the Greeting tag twice. How many times does the function run? Press to check.</summary>

Twice, once for each tag. Each run gets its own inputs. One function, many uses.

</details>

> **Remember:** A component is a normal function. It takes one object of inputs (props) and returns what to draw.

<details class="more"><summary>📖 More detail: rules and a trap</summary>

- The name starts with a capital letter. Card 7 shows why.
- Put every component at the top level of the file. The docs say a component **inside** another component is "very slow and causes bugs". Lesson [03](03-rendering-and-reconciliation.md) shows why.
- Class components still work, but the docs say: "We recommend defining components as functions instead of classes."
- In your Next.js app, `app/page.tsx` exports a function like this. React Native is the same: `View` and `Text` are components too.

Source: [Your First Component](https://react.dev/learn/your-first-component), [Component, react.dev](https://react.dev/reference/react/Component).

</details>

## 4. Who runs the function? React does, later

Here is the surprise. Writing the tag does **not** call the function. It only makes an object that holds the function. React walks the objects. A function as the type means "call it". A string as the type means "a built-in tag, stop".

```mermaid
graph TB
    A["Element with type App"] -->|type is a function| B["React calls App"]
    B --> C["Element with type Greeting"]
    C -->|type is a function| D["React calls Greeting"]
    D --> E["Element with type h1"]
    E -->|type is a string| F["A real h1 on the page"]
```

Notice: your code never calls `Greeting`. React does.

<details class="guess"><summary>🤔 Guess: App returns a Greeting tag. Has Greeting run at that moment? Press to check.</summary>

No. `App` only returned an object that names Greeting. Greeting runs a moment later, when React reads that object and sees a function.

</details>

> **Remember:** Writing `<Greeting />` does not run Greeting. React calls the function later, when it reads the object.

<details class="more"><summary>📖 More detail: step by step, what React does</summary>

| Step | What happens | Functions called | Objects React holds |
|---|---|---|---|
| 1 | You write JSX. Nothing runs. | none | none |
| 2 | The build step rewrites tags as `createElement` calls. | none | none |
| 3 | React starts with the App element. Its type is a function, so React calls `App()`. | App | App element |
| 4 | App returns an element whose type is the function Greeting. Greeting has not run. | App | App, Greeting elements |
| 5 | React sees a function type and calls `Greeting({ name: "Ana" })`. | App, Greeting | same |
| 6 | Greeting returns an element with type `"h1"`. | App, Greeting | plus h1 element |
| 7 | A string type is a built-in tag. React stops calling functions. | same | same |
| 8 | React puts a real `h1` on the page (the commit step, lesson 03). | same | same |

**Step through it yourself:** [JSX to elements stepper](visuals/01-jsx-to-elements.html). Press Next and watch the code, the objects and the calls change. The second tab shows the lowercase mistake from card 7.

Proof, run with React 19.3.1 and Node 22 (checked on 2026-12-01):

```js
const el = createElement(Badge);
console.log("done", log);        // done []
// React draws a p holding two Badge tags
console.log(log);  // [ 'Badge ran', 'Badge ran' ]
```

The first line shows that `createElement` ran nothing. The second shows that drawing ran Badge twice.

</details>

## 5. Why JSX has rules

The rules feel random until you remember the tag is a **function call**. Each rule comes from that.

| Rule | The reason |
|---|---|
| Return one root | A function returns one value. One call makes one object. |
| Close every tag | The build step must know where each call ends. |
| `className`, not `class` | Attributes become keys of an object. React uses camelCase names. |
| `{ }` holds JavaScript | Whatever is inside becomes a normal argument of the call. |

```jsx
<p>{1 + 1} {name}</p>
// becomes
createElement("p", null, 1 + 1, " ", name)
```

Notice: `1 + 1` is just an argument, so the page shows `2`.

<details class="guess"><summary>🤔 Guess: can you write an if statement inside the curly braces? Press to check.</summary>

No. An argument of a call must be a value. `if` is a statement, not a value. Use a ternary (`a ? b : c`) or `&&` instead.

</details>

> **Remember:** Each JSX rule comes from the function call: one root, closed tags, object keys. Curly braces hold any JavaScript value.

<details class="more"><summary>📖 More detail: the three official rules, and the double curly braces</summary>

The docs list three rules: return a single root element, close all the tags, and camelCase most things. Two exceptions to the camelCase rule: `aria-*` and `data-*` attributes keep their dashes.

Double curly braces such as `style={{ color: "red" }}` are not special. The outer pair is the window into JavaScript. The inner pair is an ordinary object.

Babel output for the line above, checked on 2026-12-01: `React.createElement("p", null, 1 + 1, " ", name)`.

Source: [JavaScript in JSX with Curly Braces](https://react.dev/learn/javascript-in-jsx-with-curly-braces).

</details>

## 6. Mistake 1: two tags side by side

```jsx
function Page() {
  return (
    <h1>Title</h1>
    <p>Text</p>
  );
}
```

Babel stops with: `Adjacent JSX elements must be wrapped in an enclosing tag. Did you want a JSX fragment <>...</>?`

<details class="guess"><summary>🤔 Guess: why is this an error, and how do you fix it? Press to check.</summary>

The build step would make two objects, but a function can return only one value. Wrap them in one parent. A `<div>` works. An empty wrapper `<>...</>` adds no extra tag to the page. It is called a **Fragment**.

```jsx
return (
  <>
    <h1>Title</h1>
    <p>Text</p>
  </>
);
```

</details>

> **Remember:** A function returns one value, so JSX needs one root. Use `<>...</>` to group without an extra tag.

<details class="more"><summary>📖 More detail: what a Fragment becomes</summary>

The fixed code becomes one call with a special type: `React.createElement(React.Fragment, null, h1, p)`. The page gets the `h1` and the `p` as siblings, with nothing around them.

The short form `<>...</>` cannot take a `key`. In a list of groups you write `<Fragment key={id}>` and import `Fragment` from `react`. Lesson [04](04-lists-and-keys.md) covers keys.

Source: [Fragment, react.dev](https://react.dev/reference/react/Fragment).

</details>

## 7. Mistake 2: a small letter in the name

```jsx
function Greeting({ name }) {
  return <h1>Hi {name}</h1>;
}
// in App
<greeting name="Ana" />
```

| You write | The call | The type is |
|---|---|---|
| `<Greeting />` | `createElement(Greeting)` | your function |
| `<greeting />` | `createElement("greeting")` | the string `"greeting"` |

Notice: the capital letter decides whether the name is a variable or a string in quotes.

<details class="guess"><summary>🤔 Guess: what does the page show for a tag written with a small g? Press to check.</summary>

An empty tag in the page HTML: `<greeting name="Ana"></greeting>`. The type is a string, so React treats it as a built-in tag. It never calls your function, so there is no `Hi Ana`. The fix is the capital letter.

</details>

> **Remember:** A capital letter means your component. A small letter means a built-in HTML tag.

<details class="more"><summary>📖 More detail: watch it fail</summary>

Open the [stepper](visuals/01-jsx-to-elements.html) and pick the second tab. You see `greeting` is never added to the list of called functions.

Checked on 2026-12-01 with React 19.3.1: the page HTML was `<greeting name="Ana"></greeting>`. The react.dev page for `createElement` gives the same rule: `<Something />` becomes `createElement(Something)` and `<something />` becomes `createElement('something')`.

</details>

## 8. Why it matters and what it costs

- **Without JSX:** you write `createElement("ul", null, createElement("li", null, "a"), ...)` for every tag. The shape of the page is hard to see.
- **With JSX:** the code looks like the page. And because it is only function calls, a component is easy to reuse, nest and test.
- **The cost:** you need a build step. The rules above apply. And you must keep in mind that a tag is an object, not the real thing. That is the root of many "why did it not run?" bugs.

| Question | Answer |
|---|---|
| Is a tag the real thing on the page? | No. It is an element (a plain object). |
| Who calls my component? | React, when it reads the element. |
| Where do I put JavaScript in JSX? | Inside `{ }`, as a value. |

## 9. Watch and play

All links were opened on 2026-12-01 and loaded. I found no video that I could open and check, so there is none here.

- **Play with it:** [JSX to elements stepper](visuals/01-jsx-to-elements.html) - guess when Greeting runs, then press Next. Try the lowercase tab.
- **Read:** [Writing Markup with JSX](https://react.dev/learn/writing-markup-with-jsx) - the three rules, with live examples you can edit.
- **Read:** [Your First Component](https://react.dev/learn/your-first-component) - components are functions, and the capital letter rule.
- **Read:** [createElement](https://react.dev/reference/react/createElement) - the object a tag becomes. Read the part that shows JSX and `createElement` side by side.
- **Read:** [Render and Commit](https://react.dev/learn/render-and-commit) - the kitchen story: React is the waiter, your components are the cooks.
- **Try it:** [TypeScript Playground](https://www.typescriptlang.org/play) - open the "TypeScript with React" example and read the `.JS` output tab to see what the build step writes.
- **Run it:** `node --test learn/react/practice/01-jsx-to-elements.test.js` after you do task C below.

## 10. Practice

**A. Predict the output** (write your answer before opening)

```jsx
function Badge() {
  console.log("Badge ran");
  return <b>new</b>;
}

const el = <Badge />;
console.log("done");
```

<details><summary>Answer</summary>

It prints only `done`. The tag makes an object and nobody gave that object to React. `Badge` never runs, so `Badge ran` is never printed.

</details>

**B. Fix the bug.** Find three problems.

```jsx
function Card({ title }) {
  return (
    <h2 class="title">{title}</h2>
    <p>Welcome</p>
  );
}

const view = <card title="Hi" />;
```

<details><summary>Answer</summary>

1. Two tags side by side: wrap them in a Fragment.
2. `class` should be `className`. React 19.3.1 prints a warning for `class`.
3. `<card />` has a small letter, so React treats it as an HTML tag. Use `<Card />`.

```jsx
function Card({ title }) {
  return (
    <>
      <h2 className="title">{title}</h2>
      <p>Welcome</p>
    </>
  );
}

const view = <Card title="Hi" />;
```

</details>

**C. Write it yourself.** Build a tiny React in plain JavaScript. Open [01-jsx-to-elements.js](practice/01-jsx-to-elements.js) and finish `createElement` and `renderToString`. Run `node --test learn/react/practice/01-jsx-to-elements.test.js`. The tests teach the same lesson: a component runs only when it is drawn.

<details><summary>One possible answer</summary>

```js
function createElement(type, props, ...children) {
  const copy = { ...(props || {}) };
  if (children.length === 1) copy.children = children[0];
  else if (children.length > 1) copy.children = children;
  return { type, props: copy };
}

function renderToString(node) {
  if (typeof node === "string" || typeof node === "number") return escapeHtml(node);
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map(renderToString).join("");

  const { type, props } = node;
  if (typeof type === "function") return renderToString(type(props));
  if (type === Fragment) return renderToString(props.children);

  const attrs = Object.keys(props)
    .filter((name) => name !== "children")
    .map((name) => ` ${name === "className" ? "class" : name}="${escapeHtml(props[name])}"`)
    .join("");
  return `<${type}${attrs}>${renderToString(props.children)}</${type}>`;
}
```

The key line is `type(props)`: a function type is called, and its result is drawn.

</details>

## 11. Interview question

**Q:** What is JSX, what does it turn into, and what is the difference between a component and an element?

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** a UI is easier to read as tags than as nested function calls, but a browser cannot run tags inside JavaScript.
2. **How it works:** a build tool (Babel, SWC, TypeScript) rewrites each tag into a function call, `createElement` or `jsx` in modern setups. The call returns an element, a plain object with a type and props. A component is a function that returns elements. Writing `<Greeting />` only makes an element whose type is that function. React calls the function when it reads the element. A capital letter makes the type your function. A small letter makes the type a string, which means a built-in tag.
3. **Tradeoff:** you need a build step, and JSX follows rules that come from the call (one root, closed tags, curly braces hold values, not statements). Because a tag is only an object, it is easy to think code ran when it did not.
4. **My example:** a fact: I build with React, Next.js and React Native, and ZWS is a React Native store, so its screens are components that return JSX. An idea, not a fact about my code: explain a bug where a component was written in lowercase or a Fragment was missing, and how reading the call made the cause clear. I will add a real story only after I confirm it.

</details>

## 12. Explain it back

Close this file. Explain components and JSX to a new junior in 4 parts (problem, how, tradeoff, my example). Then write your best version below and run `/explain-check components and jsx` or ask the `explain-coach` agent to review it.

### My explanation

A component is a function that returns the tags for one part of the page, like ProgressCard. I put it in its own file, so I can reuse it and keep the logic out of the main page. When I write `<ProgressCard />`, JavaScript does not run the function. It only makes an object that says "draw ProgressCard". React calls the function later, when it draws the page. The cost is that React can call it many times, so I keep each component small and do not create a component inside another component.

### Coach feedback

Pass on the main idea (second try): the tag makes an object, and React calls the function later. Pass on the tradeoff: React can call a component many times, so keep it small. Gap: the reason not to nest a component is missing. React sees a new component type on each render, so it throws away that component's state and redraws it, which is slow and causes bugs. Earlier fix: JSX is the tag syntax in your file, not a file of its own. A build step rewrites it into function calls.

## 13. Review questions (day 1, 3, 7, 21)

1. What does `<h1>Hi</h1>` turn into, step by step?
2. Does writing `<Greeting />` run the Greeting function? When does it run?
3. Why does `<greeting />` (small g) not show your component?
4. Draw the picture from card 1 from memory.

<details><summary>Answers</summary>

1. The build step rewrites it as a call like `createElement("h1", null, "Hi")`. The call returns a plain object (an element). React reads the object and puts a real `h1` on the page.
2. No. The tag only makes an element that holds the function as its type. React calls the function later, when it reads that element.
3. A small letter makes the type the string `"greeting"`. React treats a string as a built-in HTML tag and never calls your function.
4. JSX in your file, the build step, a function call, a plain object, React reads it, a real tag on the page.

</details>

## 14. Go deeper (optional)

Open these when you are ready. None of them is needed for the cards above.

<details><summary>Two build outputs, React 19 and the jsx setting</summary>

**Classic and automatic output.** Babel with the same input gave two outputs (checked on 2026-12-01):

```js
// classic: needs React in scope
React.createElement("h1", { className: "big" }, "Hi ", name)

// automatic: a helper import is added for you
import { jsxs as _jsxs } from "react/jsx-runtime";
_jsxs("h1", { className: "big", children: ["Hi ", name] })
```

The automatic form is why you do not have to write `import React from "react"` in a file that only uses JSX. Note that it puts children **inside** props. `jsxs` is used when there are several children and `jsx` when there is one.

**React 19 needs the new form.** The React 19 upgrade guide (2024-04-25) says: "In React 19, we're adding additional improvements like using ref as a prop and JSX speed improvements that require the new transform." Without it you see a console warning: "Your app (or one of its dependencies) is using an outdated JSX transform." The guide adds that most apps are not affected because the new form is already on in most setups.

**The TypeScript `jsx` setting.** `react-jsx` writes `_jsx` calls. `react-jsxdev` does the same for development. `react` writes `React.createElement`. `preserve` leaves the JSX as it is for another tool to handle. `react-native` leaves it as it is too, in a `.js` file.

**Not checked from here:** the Babel online REPL and YouTube were not reachable from where this lesson was made, so there is no link to them. Open the Babel REPL yourself to paste a line of JSX and see the output.

Source: [React 19 Upgrade Guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide), [TypeScript: TSConfig option jsx](https://www.typescriptlang.org/tsconfig/jsx.html).

</details>

## Connected lessons

- [Functions](../javascript/04-functions.md) - a component is one of these.
- [Props and state](02-props-and-state.md) - the inputs a component gets, and the data it keeps.
- [Rendering and reconciliation](03-rendering-and-reconciliation.md) - what React does with the elements, and why a component inside a component hurts.
- [Lists and keys](04-lists-and-keys.md) - many elements from one array.
- [Server and Client Components](16-server-and-client-components.md) - components that run on the server.
