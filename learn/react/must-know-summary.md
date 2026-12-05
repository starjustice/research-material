# React and frontend: what to know first

**Written:** 2026-11-25 · **For:** Software Engineer and Senior Software Engineer interviews · **Source:** [React and JavaScript frontend guide](react-js-frontend-interview-guide.md) (the React folder has a guide, not numbered lessons)

This page is a short map of the long guide. The guide is big, so this page tells you which parts to read first, and gives you the sentence to say out loud. The number in brackets, like (2.4), is the section in the guide.

**How to read the stars.** This is my judgement of how often each topic is asked.

- ★★★ Asked in almost every React interview. Learn these first.
- ★★ Often asked, especially in senior rounds.
- ★ Asked for depth, or in frontend system design rounds.

## ★★★ Learn these first

| Topic | Say this in the interview | Common trap |
|---|---|---|
| Event loop (1.3) | One macrotask runs, then all microtasks drain, then the browser may paint. Long tasks (over 50 ms) block paint and hurt INP. | Know the order: sync code, microtasks, then timers. |
| Closures and stale closures (1.2, 2.4) | A hook closes over the values of one render. An effect with missing dependencies reads old values. | Fix with the right dependency list or `setCount(c => c + 1)`. |
| `useEffect` (2.6) | It syncs with outside systems and runs after paint. Cleanup runs before the next run and on unmount. | Three mistakes: derived state in effects, unstable object or function dependencies, and no cleanup for fetch (use AbortController). |
| Keys (2.3) | Keys are identity across renders, like name tags, not seat numbers. | An index as the key breaks on delete: input values attach to the wrong rows. |
| Reconciliation and Virtual DOM (2.1, 2.2) | The Virtual DOM is not "fast". It is a strategy: diff two JS trees, then apply the smallest batch of real DOM changes. | Do not say "the Virtual DOM is faster than the DOM". |
| `useMemo`, `useCallback`, `memo` (2.10) | Measure first. Memoizing costs memory and comparisons. The React Compiler 1.0 (Oct 2025) now does it at build time. | One unstable prop defeats `memo`. |
| State management (2.8, 3.7) | Split server state from client state first. Server state goes to React Query or SWR. Small client state goes to Zustand or Context. | Context re-renders every consumer. Redux is not the default any more. |
| Server Components (2.11) | Server components run only on the server, can read the database directly and ship zero JavaScript. `"use client"` marks a boundary, keep it at the leaves. | They add complexity and tie you to a framework. |

## ★★ Learn these second

| Topic | Say this in the interview |
|---|---|
| Promises and async/await (1.5) | Await pauses the function, not the thread. Avoid awaiting in sequence when calls are independent: use `Promise.all`. |
| Debounce vs throttle (1.6) | Debounce runs after events stop (live search, about 300 ms, plus AbortController). Throttle runs at most once per interval (scroll). |
| `useState` vs `useReducer` (2.5) | `useReducer` for many fields that change together, in one testable function. |
| Controlled vs uncontrolled (2.7) | Controlled means React state is the source of truth. Uncontrolled plus FormData is simpler and faster for plain submits. |
| Custom `useFetch` hook (2.9) | Three states (loading, error, data), check `res.ok`, and abort in cleanup. Then say React Query adds caching and retries. |
| Core Web Vitals (3.3) | LCP at most 2.5 s, INP at most 200 ms (INP replaced FID in March 2024), CLS at most 0.1, measured at the 75th percentile of real users. |
| Rendering strategies | CSR, SSR, ISR, RSC. Pick per page type, not per app. That sentence is the senior answer. |
| "What happens when you type a URL?" (1.8) | DNS, TCP, TLS, HTTP, then DOM, layout, paint. Map each stage to TTFB, LCP, INP. See the [networking summary](../networking/must-know-summary.md). |

## ★★★ React basics (lessons 01 to 04, 10, 12 and 13)

Written 2026-12-01 (lessons 10, 12 and 13 added 2026-12-05) and checked against react.dev and a real React 19.3.1 run.

| Topic | Say this in the interview | Common trap |
|---|---|---|
| JSX and components ([01](01-components-and-jsx.md)) | A JSX tag is a function call that returns a plain object (an element). A component is a function. React calls it later, not when you write the tag. | Saying JSX is HTML. Forgetting that a lowercase name means a built-in tag, not your component. |
| Props and state ([02](02-props-and-state.md)) | Data goes down as props. Events go up as callbacks. State is memory a component owns. Put state in the closest common parent. | Copying a prop into state, or storing a value you can calculate. |
| Rendering ([03](03-rendering-and-reconciliation.md)) | Every update is trigger, render, commit. A render only calls your functions. A component runs again when its state changes or its parent runs. | Saying a re-render means the DOM changed. Defining a component inside another component. |
| Reconciliation ([03](03-rendering-and-reconciliation.md)) | React compares old and new elements at each spot. Same type at the same spot keeps state. A different type clears it. | Saying "the Virtual DOM is faster". |
| Lists and keys ([04](04-lists-and-keys.md)) | A key is a name tag for an item. Use a stable id from your data. A different key means a new component with fresh state. | `key={index}` on a list that can change. `Math.random()` as a key. |
| Context ([10](10-context.md)) | Context fixes prop drilling: a provider puts a value in the tree, and any component below reads it with `useContext`. When the value changes (checked with `Object.is`), every reader draws again, even inside `memo`. Put the state in a small provider that takes `children`, keep the value stable with `useMemo` or React Compiler, and split contexts by how often they change. | An inline object as the value (new every render). One big context for theme and cart. Using Context for server data or fast changing state. |
| State management ([12](12-state-management-choices.md)) | Sort state by where its truth lives. Server data goes in a data cache: one request per key (dedupe), `staleTime` (default 0) for freshness, invalidate keys after a change. Apollo normalizes by type and id, so one edit shows everywhere. Filters in the URL. The small rest in local state, Context or Zustand. | Copying server data into `useState`, Context or Redux: two truths that disagree. Forgetting that a key based cache needs `invalidateQueries`. |
| Performance ([13](13-performance.md)) | Measure with the Profiler first. Too many draws: move state down, or `memo` with stable props, or React Compiler. A slow calculation over about 1 ms: `useMemo`. Thousands of rows: virtualization. Big rarely used code: `lazy`. | `memo` with an inline function or object prop does nothing. `memo` and `useMemo` on cheap work only add cost. |

## ★★ Next.js on the server (lessons 19, 14, 16, 17, 18)

Written 2026-11-27 and checked against the Next.js 16 docs and a real Next.js 16.4.6 build.

| Topic | Say this in the interview | Common trap |
|---|---|---|
| Server side vs client side ([19](19-how-a-website-works-server-vs-client.md)) | Server side: the server sends a finished page, so the first view is fast, but each click loads a whole new page. Client side: the server sends an empty page and a script, the browser builds it, so clicks are smooth but the first view waits. Next.js sends a finished first page, then wakes it up. | Saying client side means no server. The server and database stay. |
| How a page request works ([14](14-next-js-rendering.md)) | The server sends a static shell first. Parts that need request data stream in behind Suspense. Hydration comes last, and only then do clicks work. | Saying SSR is "just HTML from the server". Forget hydration and you lose the point. |
| ISR ([14](14-next-js-rendering.md)) | A saved page that refreshes in the background. The visitor who triggers the rebuild still gets the old copy. | Knowing only `getStaticProps`. In Next.js 16 it is `use cache` plus `cacheLife`. |
| Server and Client Components ([16](16-server-and-client-components.md)) | Server Components send their result, not their code. `"use client"` marks the entry to the browser side, and its imports go along. | Putting `"use client"` on a big layout. Keep it at the leaves. |
| Props across the boundary ([16](16-server-and-client-components.md)) | Props must be serializable. Functions cannot cross, except Server Actions. A server component can sit inside a client one if you pass it as `children`. | Importing the server component into the client file. |
| Caching in Next.js 16 ([17](17-nextjs-caching-and-revalidation.md)) | Nothing is cached unless you write `use cache`. The arguments are the key. `cacheLife` sets freshness and `cacheTag` names the data. | Reading `cookies()` inside a cached function. Read it outside and pass it in. |
| `updateTag` vs `revalidateTag` ([17](17-nextjs-caching-and-revalidation.md)) | `updateTag` (Server Actions only) makes the next read wait for fresh data. `revalidateTag(tag, 'max')` serves old data first and refreshes in the background. | Using `revalidateTag` when the user must see their own change at once. |
| Server Actions ([18](18-server-actions.md)) | A function marked `'use server'`, called by a POST. It is a public endpoint. Check the session, the owner and the input inside every action. | Hiding the button and calling that "security". Taking the user id from the form. |

## ★ Frontend system design

| Topic | Say this in the interview |
|---|---|
| Render 10,000 items (3.1) | Virtualization: render only the visible window in a tall spacer. |
| Infinite scroll (3.2) | An IntersectionObserver sentinel, keyset pagination (not OFFSET), virtualization, `useInfiniteQuery`. |
| Caching layers (3.5) | Hashed assets, CDN, stale-while-revalidate (React Query `staleTime`), then deliberate client storage. |
| localStorage vs cookies (3.6) | Default for auth is an HttpOnly, Secure, SameSite cookie. Think XSS versus CSRF. |
| Real time updates (3.10) | Pick the least powerful transport that works (polling, SSE, WebSocket). Then batch updates and virtualize. |
| Frontend for millions of users (3.9) | Edge and CDN first, ship less JavaScript, rendering per page type, layered caches, error boundaries and skeletons. |

For the full frontend design round, see [system design lesson 31](../system-design/31-the-frontend-design-round.md).

## The 8 questions most likely to come up

The answer is short and is the one to say out loud first. Open the lesson in brackets when you need the full picture.

| # | Question | Short answer |
|---|---|---|
| 1 | "Explain the event loop. What does this print?" (1.3) | One task runs, then all microtasks (promises) drain, then the browser may paint. So the order is: sync code, microtasks, then timers. A long task (over 50 ms) blocks paint and hurts INP. |
| 2 | "What is a closure? What is the stale closure bug?" (1.2, 2.4) | A hook closes over the values of one render. An effect with missing dependencies keeps reading the old values. Fix it with the right dependency list, or with `setCount(c => c + 1)`. The [JavaScript closures lesson](../javascript/05-closures.md) shows the picture. |
| 3 | "How does React decide what to re-render? Why do keys matter?" (2.2, 2.3, lessons 03 and 04) | A component runs again when its own state changes or its parent runs. Same props does not stop it. A render only calls your function. Then React compares the old and new elements, and commit changes only what is different. Keys are identity, like name tags, not seat numbers. With an index as the key, delete a row and the typed text lands on the wrong row. |
| 4 | "When would you use `useMemo`? What does the compiler change?" (2.10) | Measure first. Memoizing costs memory and comparisons. The React Compiler 1.0 (Oct 2025) now does it at build time. One unstable prop (a new object or function each render) defeats `memo`. Measured in [lesson 13](13-performance.md): 200 rows drew with an inline function, 0 with `useCallback` or the compiler. |
| 5 | "Redux, Context or Zustand?" Start with "is it server state?". (3.7) | Split server state from client state first. Server state goes to React Query or SWR. Small client state goes to Zustand or Context. Context re-renders every consumer, even inside `memo`, and has no selectors, so keep it for values that rarely change. Zustand selectors draw only the components whose piece changed. Redux is not the default any more. See [lesson 10](10-context.md) and [lesson 12](12-state-management-choices.md). |
| 6 | "Server Components: what do they give you and what do they cost?" (2.11, lesson 16) | They run only on the server, can read the database directly, and send their result with zero JavaScript. `"use client"` marks the entry to the browser side, so keep it at the leaves. The cost is more complexity, and being tied to a framework. Props across the boundary must be serializable. |
| 7 | "How does caching work in Next.js 16? How do you refresh after a change?" (lesson 17) | Nothing is cached unless you write `use cache`. The arguments are the key. `cacheLife` sets how fresh it stays, and `cacheTag` names the data. After a change, `updateTag` (Server Actions only) makes the next read wait for fresh data. `revalidateTag(tag, 'max')` serves old data first and refreshes in the background. |
| 8 | "What are Server Actions and what are the security risks?" (lesson 18) | A function marked `'use server'`, called by a POST. It is a public endpoint, so anyone can call it. Check the session, the owner and the input inside every action. Hiding the button is not security, and never take the user id from the form. |

## Practice

- [React hooks and fetching workbook](react-hooks-fetching-practice.md) for hands-on code.
- The [visual cheat sheet](react-js-frontend-interview-guide-cheatsheet.html) is a good last read.
- For the JavaScript side, use the [JavaScript summary](../javascript/must-know-summary.md).

## Honest notes

- This page compresses the guide's own TL;DR and question list. Version facts (React 19.2, Compiler 1.0, Next.js 16, INP thresholds) were written into the guide in 2025 and 2026. Check them again before an interview if they matter for the role.
- The main guide has no numbered lessons. The Next.js lessons (14, 16, 17, 18) do have quizzes you can take in the browser.
