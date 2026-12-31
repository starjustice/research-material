# 12. State management choices

> **Subject:** React · **Lesson:** 12 · **Made:** 2026-12-05 · **Status:** learning
>
> **You will be able to:** sort any piece of state into the right place (a data cache, the URL, local state, Context or a store), say why server data belongs in a cache and not in Context, and explain when a normalized cache helps.
>
> **Before this:** [Data fetching](11-data-fetching.md) · **Next:** [Performance](13-performance.md)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 25 minutes for the cards.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- Sort state by where its truth lives: the server, the URL, one component, or many components.
- A data cache shares one request between every component that asks for the same key. Context and `useEffect` do not.
- `staleTime` says how long a copy is good enough. The default is 0, so set it for data that changes slowly.
- A key based cache keeps one copy per key. After a change, you name the keys that are now old.
- A normalized cache stores each object once by type and id. Change it once and every screen sees the change.
- Never copy server data into `useState`, Context or Redux. Read it from the cache where you need it.
- Go down the ladder only when you need to: local state, lift it, Context, a store, Redux Toolkit.
- The rule is the same in every stack: server data in a cache, client state as small as possible.
<!-- quick-summary:end -->

## 1. The idea: four drawers, not one box

You clean a messy room. You do not throw everything in one box. Clothes go in one drawer, papers in another, keys on a hook.

State is the same. Most bugs and slow screens come from one wrong question: "where do I put **all** my state?" The better question is "**what kind** of state is this?"

```mermaid
graph TB
    A["A piece of state"] --> B["Truth on the server?<br/>yes: a data cache"]
    B -->|no| C["Truth in the address bar?<br/>yes: the URL"]
    C -->|no| D["Only one component uses it?<br/>yes: useState"]
    D -->|no| E["Many components use it<br/>Context or a store"]
```

Notice: the first question is not "Redux or Zustand?". It is "does this data really belong to the server?".

<details class="guess"><summary>🤔 Guess: a list of orders from your API. Which drawer? Press to check.</summary>

**Server data.** The database holds the truth. The app only keeps a copy, so it belongs in a data cache like React Query or Apollo. Cards 2 to 5 show why.

</details>

> **Remember:** sort state by where its truth lives: the server, the URL, one component, or many components.

<details class="more"><summary>📖 More detail: the four new words</summary>

- **Server data:** data whose truth lives in your database. The app only holds a copy. The interview word is **server state**.
- **Data cache:** a library that keeps copies of server data, shares them, and knows when they are old. React Query (TanStack Query), SWR and Apollo Client are data caches.
- **Stale:** an old copy that may not match the server any more.
- **Normalized cache:** a cache that keeps **one** copy of each object, by its type and id. Card 5 shows it.

The TanStack docs say it plainly: TanStack Query is a "server-state library", and Redux, MobX and Zustand are "client-state libraries". After you move server data out, the shared client state left over "is usually very tiny".

Source: [Does TanStack Query replace Redux?](https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state), opened 2026-12-05.

</details>

## 2. Server data in Context: the hidden cost

You put the signed in user in Context. Each screen that needs fresh data fetches it in a `useEffect`. Two components on one screen both need the user.

| How you fetch | Network calls for 2 components |
|---|---|
| `useEffect` + `fetch` in each | **2** |
| `useQuery` with the same key in each | **1** |

```jsx
function Name() {
  const q = useQuery({
    queryKey: ["user"],
    queryFn: getUser,
  });
  return q.data?.name;
}
```

<details class="guess"><summary>🤔 Guess: why does useQuery make only one call? Press to check.</summary>

Both components ask for the key `["user"]`. The cache sees that a request for that key is already on its way. The second component waits for the same answer. This is called **dedupe**. Measured with TanStack Query 5.108.5: 1 call. With `useEffect` in each: 2 calls.

</details>

> **Remember:** a data cache shares one request between every component that asks for the same key. Context and `useEffect` do not.

<details class="more"><summary>📖 More detail: what else a data cache gives you</summary>

A data cache also handles the boring parts you would write by hand around Context:

- loading and error state for every request
- retry: failed requests are "silently retried 3 times, with exponential backoff delay"
- refetch when the window gets focus again or the network comes back
- cleanup: unused data is removed after 5 minutes (`gcTime`)

Context can still hold **who** is signed in (an id, a role). The full profile, orders and lists come from the cache.

Source: [Important defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults), opened 2026-12-05.

</details>

## 3. Fresh or stale: staleTime

A copy of server data gets old. The cache needs a rule: how long is a copy good enough?

```mermaid
graph TB
    A["Fetch user<br/>copy is fresh"] -->|staleTime passes| B["Copy is stale<br/>still shown"]
    B -->|a screen opens again| C["Show the old copy<br/>and fetch in the background"]
    C --> D["New copy replaces it"]
```

Notice: the user never sees a spinner on the second visit. They see the old copy first, then the new one. This pattern is called **stale while revalidate**.

<details class="guess"><summary>🤔 Guess: by default, how long is a copy fresh in TanStack Query? Press to check.</summary>

**0 ms.** It is stale at once. Every new screen that uses it fetches in the background. Measured: open, close and open a screen again with the default: 2 calls. With `staleTime: 60000`: 1 call.

</details>

> **Remember:** `staleTime` says how long a copy is good enough. The default is 0, so set it for data that changes slowly.

<details class="more"><summary>📖 More detail: picking a staleTime</summary>

| Data | A sensible staleTime |
|---|---|
| a stock price, a chat | 0 (default) |
| a product list | 30 to 60 seconds |
| the list of countries, app settings | many minutes, or `Infinity` |

Do not confuse the two timers. `staleTime` decides **when to fetch again**. `gcTime` (5 minutes by default) decides **when to throw away** a copy no screen uses.

Source: [useQuery reference](https://tanstack.com/query/latest/docs/framework/react/reference/useQuery), the options table, opened 2026-12-05.

</details>

## 4. The same post in two places

A post shows in the feed and on its own page. The user likes it on its page: 10 likes become 11. They go back to the feed.

A **key based cache** (TanStack Query) keeps one copy per key. `["feed"]` and `["post", 7]` are two separate copies.

```mermaid
graph TB
    A["key feed<br/>post 7 has 10 likes"] ~~~ B["key post 7<br/>post 7 has 11 likes"]
    B -->|you must say| C["invalidateQueries feed"]
    C --> D["feed fetches again<br/>now 11"]
```

<details class="guess"><summary>🤔 Guess: you update `["post", 7]` to 11 likes. What does the feed show? Press to check.</summary>

**Still 10.** The cache does not know that the feed holds the same post. Measured with TanStack Query 5.108.5: post 11, feed 10. You fix it by telling the cache which keys are old: `invalidateQueries({ queryKey: ["feed"] })`. It then fetches the feed again.

</details>

> **Remember:** a key based cache keeps one copy per key. After a change, you name the keys that are now old.

<details class="more"><summary>📖 More detail: what invalidate does</summary>

`invalidateQueries` marks the matching copies as stale, even if their `staleTime` says fresh. If a screen is showing that data now, it "will also be refetched in the background".

Use key prefixes so one call clears a group: `invalidateQueries({ queryKey: ["posts"] })` matches `["posts"]`, `["posts", 7]` and `["posts", { page: 2 }]`.

Source: [Query invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation), opened 2026-12-05.

</details>

## 5. Normalize: keep one copy of each object

A **normalized cache** (Apollo Client for GraphQL) splits each answer into objects. Each object is stored **once**, under its type and id, like `Post:7`. Queries only point to it.

```mermaid
graph TB
    A["query feed"] -->|points to| C["Post:7<br/>likes 11"]
    B["query post 7"] -->|points to| C
```

<details class="guess"><summary>🤔 Guess: you write post 7 with 11 likes. What does the feed show now? Press to check.</summary>

**11.** There is only one `Post:7`. The feed and the post page both point to it. Measured with Apollo Client 4.3.9: the cache held `Post:7`, `Post:8` and `ROOT_QUERY`. The feed was a list of pointers: `{"__ref":"Post:7"}`. After the write, both showed 11.

</details>

> **Remember:** a normalized cache stores each object once by type and id. Change it once and every screen sees the change.

<details class="more"><summary>📖 More detail: the limits, and normalizing by hand</summary>

- **New or deleted items:** Apollo updates objects it already has. A new object "isn't automatically added to any list fields". For a new or deleted item you write an `update` function or refetch the list.
- **It needs ids:** every type needs an `id` (and `__typename`, which Apollo adds). No id, no normalizing.
- **By hand in Redux:** Redux suggests storing client data "as if it were a database". Redux Toolkit's `createEntityAdapter` keeps the shape `{ ids: [], entities: {} }` for you. The reasons: copies are hard to keep in step, and nested updates are hard to write.

| | Key based (TanStack Query, SWR) | Normalized (Apollo, Relay) |
|---|---|---|
| Stores | one answer per key | one object per type and id |
| After an edit | you invalidate keys | objects update by themselves |
| Lists after add or delete | refetch | update function or refetch |
| Setup | small | ids everywhere, cache rules |
| Fits | REST, any API | GraphQL |

Sources: [Apollo caching overview](https://www.apollographql.com/docs/react/caching/overview), [Apollo mutations](https://www.apollographql.com/docs/react/data/mutations), [Normalizing state shape](https://redux.js.org/usage/structuring-reducers/normalizing-state-shape), [createEntityAdapter](https://redux.js.org/toolkit/api/createEntityAdapter), all opened 2026-12-05.

</details>

## 6. Mistake 1: copying server data into state

You get the user from the cache, then copy the name into `useState` "to edit it later".

```jsx
const q = useQuery({
  queryKey: ["user"],
  queryFn: getUser,
});
const [name] =
  useState(q.data.name);
```

<details class="guess"><summary>🤔 Guess: the cache gets a new name, Ben. What do the two show? Press to check.</summary>

The cache shows **Ben**. The copy in `useState` still shows **Ann**. `useState` only uses its starting value on the first draw. Measured: `from cache: Ben | copy in useState: Ann`. Now you have two truths, and they disagree.

</details>

> **Remember:** never copy server data into `useState`, Context or Redux. Read it from the cache where you need it.

<details class="more"><summary>📖 More detail: when a copy is fine</summary>

react.dev calls this "mirroring props in state" and says to avoid redundant and duplicated state.

A copy is fine in one case: a form. The form starts from the server value, the user edits a draft, and the draft is sent on save. Name it clearly, like `draftName`. Then after saving, invalidate the key so the cache fetches the new truth.

Source: [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure), opened 2026-12-05.

</details>

## 7. Client state: start small, then grow

What is left after server data and the URL is small. Pick the smallest tool that works.

```mermaid
graph TB
    A["useState in the component"] -->|two siblings need it| B["lift it to the parent"]
    B -->|many layers need it| C["Context<br/>if it changes rarely"]
    C -->|it changes often| D["Zustand with selectors"]
    D -->|big team, strict rules| E["Redux Toolkit"]
```

<details class="guess"><summary>🤔 Guess: a cart badge that changes every time you tap "add". Context or Zustand? Press to check.</summary>

**Zustand.** Context draws every reader again on any change. Zustand only draws the components whose picked piece changed. Lesson [10](10-context.md) measured this: ThemeButton 0, CartBadge 1.

</details>

> **Remember:** go down the ladder only when you need to: local state, lift it, Context, a store, Redux Toolkit.

<details class="more"><summary>📖 More detail: URL state</summary>

Filters, the open tab, the page number and the search text often belong in the **URL**:

- you can share the link, and it opens the same view
- the back button works
- a refresh keeps it

In Next.js, read it with `useSearchParams` or the `searchParams` prop. In React Native there is no address bar, so this becomes navigation params.

</details>

## 8. Your stack: where server data lives

| Stack | Server data | Shared client state |
|---|---|---|
| Next.js App Router | fetch in Server Components, cache with `use cache` (lesson [17](17-nextjs-caching-and-revalidation.md)). In client parts, React Query or SWR | Context, Zustand |
| React app with REST | TanStack Query | Context, Zustand |
| React app with GraphQL | Apollo Client (normalized) | Context, Zustand |
| React Native | TanStack Query or Apollo, plus a saved copy for offline | Zustand, Context, saved with MMKV |

<details class="guess"><summary>🤔 Guess: in Next.js, does a Server Component need React Query? Press to check.</summary>

**No.** A Server Component is an `async` function. It awaits `fetch` or a Prisma call directly. The Next.js docs suggest SWR or React Query only for fetching in Client Components.

</details>

> **Remember:** the rule is the same in every stack: server data in a cache, client state as small as possible.

<details class="more"><summary>📖 More detail: React Native extras</summary>

- **Offline:** `PersistQueryClientProvider` with `@tanstack/query-async-storage-persister` saves the cache to the phone and restores it at start. Set `gcTime` the same as or higher than the save time (`maxAge`, 24 hours by default), or restored data is thrown away.
- **Network and focus:** a phone has no window focus. The TanStack React Native page shows `onlineManager` with NetInfo, and `focusManager` with `AppState`, so the cache refetches when the app comes back.
- Lesson [RN 09, Offline storage](../react-native/09-offline-storage.md) covers MMKV and SQLite.

Sources: [Fetching data, Next.js](https://nextjs.org/docs/app/getting-started/fetching-data), [persistQueryClient](https://tanstack.com/query/latest/docs/framework/react/plugins/persistQueryClient), [React Native, TanStack](https://tanstack.com/query/latest/docs/framework/react/react-native), opened 2026-12-05.

</details>

## 9. Why it matters and what it costs

- **Without sorting:** server data sits in Context or Redux. You write loading flags by hand, fetch the same thing twice, and show stale numbers.
- **With sorting:** a cache handles fetching, sharing, freshness and retries. The client state left over is tiny, so Context or a small store is enough.
- **The cost:** one more library and its rules to learn (keys, `staleTime`, invalidation). A normalized cache adds more setup: ids on every type and rules for lists.

## 10. Watch and play

Each link was opened on 2026-12-05. For the videos I checked only the title and channel, not the whole video.

- **Play with it:** [Step page: one post, two caches](visuals/12-two-caches.html) - like a post, then watch the feed in each cache.
- **Video:** [Learn data fetching with React Query (better than useEffect)](https://www.youtube.com/watch?v=eSdFu-7VoYM) Proshore - why a cache beats `useEffect`.
- **Video:** [Simple As Possible TanStack Query Tutorial (React Query)](https://www.youtube.com/watch?v=w9r55wd2CAk) LearnWebCode - `useQuery` and keys, slowly.
- **Read:** [Does TanStack Query replace Redux?](https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state) - server state vs client state in one page.
- **Read:** [Apollo caching overview](https://www.apollographql.com/docs/react/caching/overview) - the picture of a normalized cache.
- **Read:** [Frontend system design, Part 4](../system-design/frontend-system-design.md) - the client data layer, optimistic updates and dedupe.

## 11. Practice

**A. Predict the output** (write your answer before opening)

A TanStack Query cache holds `["feed"]` with post 7 at 10 likes, and `["post", 7]` at 10 likes. You call `setQueryData(["post", 7], { id: 7, likes: 11 })`. What do the feed and the post page show?

<details><summary>Answer</summary>

Post page **11**, feed **10**. A key based cache keeps one copy per key. Invalidate `["feed"]`, or update it too with `setQueryData`. In Apollo, both would show 11.

</details>

**B. Fix the bug**

The orders screen shows old orders after the user places a new one. The code:

```jsx
const OrdersContext = createContext([]);
function OrdersProvider({ children }) {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    getOrders().then(setOrders);
  }, []);
  return (
    <OrdersContext value={orders}>
      {children}
    </OrdersContext>
  );
}
```

<details><summary>Answer</summary>

The orders are server data copied into Context. They are fetched once and never again. Move them to a data cache and invalidate after the new order:

```jsx
const orders = useQuery({
  queryKey: ["orders"],
  queryFn: getOrders,
});
// after placing an order:
queryClient.invalidateQueries({
  queryKey: ["orders"],
});
```

</details>

**C. Write it yourself**

Open [practice/12-two-caches.js](practice/12-two-caches.js). It is plain JavaScript. You write two tiny caches:

1. `keyCache()`: `set(key, value)`, `get(key)`, `invalidate(prefix)` and `isStale(key)`.
2. `normalizedCache()`: `write(rootKey, data)` stores every object with `__typename` and `id` once, and `read(rootKey)` builds the answer back from the stored objects.

Run `node --test learn/react/practice/12-two-caches.test.js`. It fails at first. Make it pass.

<details><summary>One possible answer</summary>

```js
const keyOf = (key) => JSON.stringify(key);

function keyCache() {
  const store = new Map();
  return {
    set(key, value) {
      store.set(keyOf(key), { key, value, stale: false });
    },
    get(key) {
      const hit = store.get(keyOf(key));
      return hit ? hit.value : undefined;
    },
    invalidate(prefix) {
      for (const entry of store.values()) {
        const starts = prefix.every(
          (part, i) => keyOf(part) === keyOf(entry.key[i])
        );
        if (starts) entry.stale = true;
      }
    },
    isStale(key) {
      const hit = store.get(keyOf(key));
      return hit ? hit.stale : true;
    },
  };
}

const isEntity = (x) =>
  x !== null && typeof x === "object" &&
  !Array.isArray(x) && "__typename" in x && "id" in x;

function normalizedCache() {
  const objects = new Map();
  const roots = new Map();

  function save(value) {
    if (Array.isArray(value)) return value.map(save);
    if (value === null || typeof value !== "object") return value;
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = save(v);
    if (!isEntity(value)) return out;
    const id = value.__typename + ":" + value.id;
    objects.set(id, { ...(objects.get(id) || {}), ...out });
    return { __ref: id };
  }

  function load(value) {
    if (Array.isArray(value)) return value.map(load);
    if (value === null || typeof value !== "object") return value;
    if (value.__ref) return load(objects.get(value.__ref));
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = load(v);
    return out;
  }

  return {
    write(rootKey, data) {
      roots.set(rootKey, save(data));
    },
    read(rootKey) {
      return roots.has(rootKey)
        ? load(roots.get(rootKey))
        : undefined;
    },
    ids() {
      return [...objects.keys()];
    },
  };
}
```

Checked: the tests fail on the stub (13 of 13) and pass with this answer (13 of 13).

</details>

## 12. Interview question

**Q:** How do you decide where state lives in a React app? Redux, Context, Zustand or React Query?

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** one global store for everything mixes server data with UI state. You end up writing loading flags by hand, fetching twice and showing stale data.
2. **How it works:** I sort by where the truth lives. Server data goes in a data cache: TanStack Query for REST, Apollo for GraphQL. It shares one request per key, keeps copies fresh with `staleTime`, and refetches after I invalidate a key. Apollo normalizes by type and id, so an edit shows everywhere. Filters go in the URL. The rest is local state, lifted when needed. Shared client state that changes rarely goes in Context. If it changes often, I use Zustand with selectors.
3. **Tradeoff:** a cache is one more library with its own rules. A normalized cache needs ids on every type and update rules for lists. Redux Toolkit is still right for a big team that wants strict structure.
4. **My example:** an idea, not a fact about my projects: in a GraphQL app like DBO, a normalized Apollo cache would let a product edit in the admin show in every list without refetching. I will replace this with what I really used after I check the code.

</details>

## 13. Explain it back

Close this file. Explain where state should live to a new junior in 4 parts (problem, how, tradeoff, my example). Draw card 1's sorting picture and card 5's normalized cache from memory. Then write your best version below and run `/explain-check state management` or ask the `explain-coach` agent to review it.

### My explanation

<write here>

### Coach feedback

<the explain-coach agent writes here>

## 14. Review questions (day 1, 3, 7, 21)

1. What are the four kinds of state, and where does each one go?
2. Two components ask for the same data. Why does a data cache make one request and `useEffect` make two?
3. After liking a post, the feed shows the old count. Why, in a key based cache, and what fixes it? What would a normalized cache do?
4. Draw card 5 from memory: two queries pointing to one `Post:7`.

<details><summary>Answers</summary>

1. Server data in a data cache, URL state in the URL, local state in `useState`, shared client state in Context or a store.
2. The cache shares one request per key (dedupe). Each `useEffect` starts its own request.
3. The feed and the post are two copies under two keys. Invalidate `["feed"]` so it fetches again. A normalized cache stores `Post:7` once, so the feed shows 11 by itself.
4. `query feed` and `query post 7` both have an arrow to one box, `Post:7 likes 11`.

</details>

## 15. Go deeper (optional)

Open these when you are ready. None of them is needed for the cards above.

<details><summary>Structural sharing, optimistic updates, versions</summary>

- **Structural sharing:** when TanStack Query fetches again, it keeps the old objects that did not change. So a `memo` row for an unchanged item gets the same object and skips drawing. It works only with JSON-like values. Measured through a query observer (what `useQuery` uses): after a refetch where only post 7 changed, post 8 was the very same object and post 7 was a new one.
- **Optimistic updates:** change the cache before the server answers, and roll back on error. See Part 4 of [Frontend system design](../system-design/frontend-system-design.md).
- **SWR:** another key based cache, from Vercel. Same ideas as TanStack Query, with a smaller API.
- **Relay:** a normalized GraphQL client from Meta. Stricter than Apollo, built around fragments.
- **Versions:** checked on 2026-12-05 with React 19.3.1, TanStack Query 5.108.5, Apollo Client 4.3.9 and jsdom 31.0.1.
- **Server side caching** is a different layer: see the [caching and CDN guide](../system-design/caching-and-cdn-in-depth.md) and lesson [17](17-nextjs-caching-and-revalidation.md).

</details>

## Connected lessons

- [Context](10-context.md) - when Context is the right drawer, and what it costs.
- [Data fetching](11-data-fetching.md) - loading, errors and race conditions, and why a cache solves them.
- [Performance](13-performance.md) - what to do when the screen is slow even with the right drawers.
- [Next.js caching and revalidation](17-nextjs-caching-and-revalidation.md) - the server side of the same idea.
- [The React interview guide](react-js-frontend-interview-guide.md) - section 3.7, Redux vs Context vs Zustand.
