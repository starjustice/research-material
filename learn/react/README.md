# React

How React turns state into UI, how rendering works, and the hooks you use every day.

**Why it matters in interviews:** React questions at senior level are about rendering: why a component re-renders, stale closures in hooks, and performance. Plus Next.js rendering choices.

**Short on time?** Read [what to know first](must-know-summary.md). It ranks the lessons by how often interviewers ask them.


## The map

How the lessons connect. Learn left to right.

```mermaid
graph LR
    A["Components and props"] --> B["State"]
    B --> C["Rendering"]
    C --> D["Hooks"]
    D --> E["Data fetching"]
    C --> F["Performance"]
    F --> W["Server side vs client side"]
    W --> G["Next.js rendering"]
    G --> H["Server and Client Components"]
    H --> I["Caching"]
    I --> J["Server Actions"]
```

## Lessons, one concept per file

Each lesson is one small file made from [the lesson template](../../templates/lesson-template.md): picture first, a code trace, practice, links to watch and play, and an explain it back section.

Status: `planned` (not written yet), `ready` (written, not studied), `learning`, `can explain` (passed explain-check).

### Basics

| # | Lesson | You will understand | Status |
|---|---|---|---|
| 01 | [Components and JSX](01-components-and-jsx.md) | what JSX compiles to, components as functions | learning |
| 02 | [Props and state](02-props-and-state.md) | data down, events up, when state lives where | learning |
| 03 | [Rendering and reconciliation](03-rendering-and-reconciliation.md) | what a render is, the virtual DOM diff, why keys matter | learning |
| 04 | [Lists and keys](04-lists-and-keys.md) | what goes wrong with index keys | learning |

### Hooks

| # | Lesson | You will understand | Status |
|---|---|---|---|
| 05 | [useState](05-usestate.md) | batching, functional updates, why state is a snapshot | learning |
| 06 | [useEffect](06-useeffect.md) | when it runs, cleanup, dependency array, stale closures | learning |
| 07 | [useRef](07-useref.md) | values that survive renders without causing them, DOM refs | learning |
| 08 | [useMemo and useCallback](08-usememo-and-usecallback.md) | what they cache, when they help, when they waste | learning |
| 09 | [Custom hooks](09-custom-hooks.md) | pulling logic out of components, and why each call gets its own box | learning |
| 10 | [Context](10-context.md) | sharing state without props, and its re-render cost | learning |

### Senior level

| # | Lesson | You will understand | Status |
|---|---|---|---|
| 11 | Data fetching `11-data-fetching.md` | loading and error states, race conditions, React Query | planned |
| 12 | [State management choices](12-state-management-choices.md) | local, context, Redux, Zustand, server state, and when a normalized cache helps | learning |
| 13 | [Performance](13-performance.md) | React.memo, profiling, splitting code, virtualization | ready |
| 14 | [Next.js rendering](14-next-js-rendering.md) | how a page request works: SSR, hydration, static pages, ISR, streaming, when to pick each | ready |
| 15 | Testing React `15-testing-react.md` | React Testing Library, what to test | planned |

### Next.js on the server

How Next.js 16 works on the server side. Start with 19 (the basics), then 14, 16, 17, 18.

| # | Lesson | You will understand | Status |
|---|---|---|---|
| 19 | [How a website works: server side and client side](19-how-a-website-works-server-vs-client.md) | what the server and browser each do, three ways to build a page, why Next.js mixes them (read this first) | ready |
| 16 | [Server and Client Components](16-server-and-client-components.md) | what runs where, what `"use client"` does, what can cross the boundary | ready |
| 17 | [Caching and revalidation](17-nextjs-caching-and-revalidation.md) | `use cache`, `cacheLife`, tags, `updateTag` vs `revalidateTag` | ready |
| 18 | [Server Actions](18-server-actions.md) | forms that call the server, why they are public doors, what to check | ready |

**To make the next lesson:** in a chat with this folder open, say `/learn react 01` to learn it live with Claude, or ask "make lesson react 01" and the `research-material` agent writes the file. When a lesson file exists, its row becomes a link and the status changes to `ready`.

## Guides already here

Longer guides that cover many concepts at once. Good for revision after the lessons.

- [React and JS frontend interview guide (the main guide)](react-js-frontend-interview-guide.md)
- [React hooks and fetching workbook (hands on)](react-hooks-fetching-practice.md)

## Visual cheatsheets

Open in the browser. Everything visible on one page.

- [React and JS visual cheatsheet](react-js-frontend-interview-guide-cheatsheet.html)

## Step-by-step pages

Press Next and watch it move.

- [JSX to elements to screen](visuals/01-jsx-to-elements.html) - what a tag becomes and when your function runs (lesson 01)
- [Data down, events up](visuals/02-data-down-events-up.html) - props, callbacks and lifting state (lesson 02)
- [Render and diff](visuals/03-render-and-diff.html) - trigger, render, commit, and what React keeps (lesson 03)
- [The index key bug](visuals/04-index-key-bug.html) - typed text sticks to the wrong row (lesson 04)
- [Who draws again](visuals/10-who-draws-again.html) - prop drilling, Context, a provider with children, one big context, split contexts (lesson 10)
- [One post, two caches](visuals/12-two-caches.html) - a like in a key based cache and in a normalized cache (lesson 12)
- [One key press, 200 rows](visuals/13-one-key-press.html) - plain rows, memo, useCallback, React Compiler, state moved down (lesson 13)
- [Server side, client side and the mix](visuals/19-server-vs-client.html) - the same page built three ways
- [Next.js request journey](visuals/14-request-journey.html) - one visit: shell, streaming, hydration

## Practice

- [Tiny JSX to string (lesson 01)](practice/01-jsx-to-elements.js) - run `node --test learn/react/practice/01-jsx-to-elements.test.js`
- [Props and state model (lesson 02)](practice/02-props-and-state.js) - run `node --test learn/react/practice/02-props-and-state.test.js`
- [Tiny diff (lesson 03)](practice/03-tiny-diff.js) - run `node --test learn/react/practice/03-tiny-diff.test.js`
- [Match rows by key (lesson 04)](practice/04-match-by-key.js) - run `node --test learn/react/practice/04-match-by-key.test.js`
- [Two ways to build a page (lesson 19)](practice/19-two-ways.js) - run `node --test learn/react/practice/19-two-ways.test.js`
- [Tiny cache with tags (lesson 17)](practice/17-tiny-cache.js) - run `node --test learn/react/practice/17-tiny-cache.test.js`

## Watch and play

Trusted places to see the ideas, not only read them. Each lesson adds its own checked video and visualizer links.

- [react.dev Learn](https://react.dev/learn) - the official docs, with interactive examples on every page
- [Thinking in React](https://react.dev/learn/thinking-in-react) - how to break a UI into components and state
- [roadmap.sh React](https://roadmap.sh/react) - visual map of the topics
