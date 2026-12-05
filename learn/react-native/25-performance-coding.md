# 25. Performance coding

> **Subject:** React Native · **Lesson:** 25 · **Made:** 2026-12-05 · **Status:** ready
>
> **You will be able to:** take a slow product list in a live coding round and fix it step by step: stable keys, rows that skip drawing, a cheap selected state, `getItemLayout`, no heavy work inside rows, FlashList and cached images.
>
> **Before this:** [Performance on mobile](10-performance-on-mobile.md) · **Next:** 26 Testing React Native (planned)
>
> **How to read it:** one card is one idea. Look at the picture, guess, then press the orange bar to check. The blue bars (📖 More detail) hold the longer explanation. Skip them on the first read, open them when you want more. About 25 minutes for the cards.

<!-- quick-summary:start -->
## Quick summary

> Short on time? Read only this. These are the "Remember" lines from the cards below, so you can read the whole lesson in one minute.

- Fix the rows before you swap the list. Say what each change fixes.
- Use the item's id as the key, never the index.
- A row skips only if it is in `memo` and every prop it gets is stable. Wrap the functions you pass to rows in `useCallback`.
- Give each row only what it needs, like `isSelected`, not the shared `selectedId`. Then a change draws two rows, not all.
- With fixed height rows, `getItemLayout` tells the list each row's place, so it skips measuring.
- A row draws many times. Move setup work (formatters, sorting, filtering) out of the row.
- FlashList reuses rows as you scroll. Keep row state outside the row, or use `useRecyclingState`.
- Use a cached image component, a small placeholder, and `recyclingKey` in recycled lists.
<!-- quick-summary:end -->

## 1. The task: "this list is slow, fix it"

A common live coding task: you get a product list screen with 1,000 items. Scrolling stutters and tapping "add to cart" lags. Fix it, and say why each change helps.

```mermaid
graph TB
    A["1 stable keys<br/>keyExtractor"] --> B["2 rows skip drawing<br/>memo plus stable props"]
    B --> C["3 cheap selection<br/>pass a true or false"]
    C --> D["4 fixed height<br/>getItemLayout"]
    D --> E["5 no heavy work in rows"]
    E --> F["6 FlashList and cached images"]
```

Notice: steps 1 to 5 are small code changes in the same file. Step 6 swaps a library. Do the cheap steps first, and say out loud what each one fixes.

<details class="guess"><summary>🤔 Guess: why not start with step 6, the faster list? Press to check.</summary>

Because a faster list still draws your slow rows. If every row draws again on each tap, FlashList draws them again too. Fix the rows first, then the list.

</details>

> **Remember:** fix the rows before you swap the list. Say what each change fixes.

<details class="more"><summary>📖 More detail: the words, and what lesson 10 already covered</summary>

Lesson [10](10-performance-on-mobile.md) explained the frame budget, the two threads, and why `memo` needs stable props. This lesson is the hands-on version for a coding round.

- **Recycling:** FlashList reuses a row's component for a new item as you scroll, instead of making a new one. Card 7.
- **Placeholder:** a tiny blurry picture shown while the real image loads. Card 8.

Measuring on a real phone needs a release build (lesson 10). The counts in this lesson come from React 19.3.1 with react-native-web 0.21.4 in jsdom, which uses the same list code (`VirtualizedList`) as React Native. That counts draws, not frame times.

</details>

## 2. Step 1: a stable key

```jsx
<FlatList
  data={products}
  keyExtractor={(p) => p.id}
  renderItem={renderItem}
/>
```

The key tells the list which row is which item. FlatList uses it "for caching and as the React `key` to track item re-ordering".

<details class="guess"><summary>🤔 Guess: what goes wrong with the index as the key when an item is deleted? Press to check.</summary>

Every row below the deleted one gets a new key. The list treats them as changed rows and draws them again. Any state inside a row (an open menu, a typed quantity) moves to the wrong item. React lesson [04](../react/04-lists-and-keys.md) shows it step by step.

</details>

> **Remember:** use the item's id as the key, never the index.

## 3. Step 2: rows that skip drawing

The screen has a cart count in state. Each "add" changes it. Does every visible row draw again?

```jsx
const ProductRow = memo(function
  ProductRow({ item, onAdd }) { ... });

const onAdd = useCallback(
  (id) => addToCart(id), []);
const renderItem = useCallback(
  ({ item }) => (
    <ProductRow item={item}
      onAdd={onAdd} />
  ), [onAdd]);
```

| Row | `renderItem` | `onAdd` | Rows drawn again after the cart changes (10 mounted) |
|---|---|---|---|
| plain | inline | inline | 10 |
| `memo` | inline | inline | 10 |
| `memo` | `useCallback` | inline | 10 |
| `memo` | inline | `useCallback` | 0 |
| `memo` | `useCallback` | `useCallback` | 0 |

<details class="guess"><summary>🤔 Guess: which change actually stopped the rows from drawing? Press to check.</summary>

**`memo` on the row plus a stable `onAdd`.** Rows only skip when every prop they get is the same. A new `onAdd` each draw breaks `memo`, even with `renderItem` in `useCallback`. The docs still say to put `renderItem` in `useCallback`, so do both.

</details>

> **Remember:** a row skips only if it is in `memo` and every prop it gets is stable. Wrap the functions you pass to rows in `useCallback`.

<details class="more"><summary>📖 More detail: why renderItem still matters</summary>

`renderItem` is a prop of the list itself. A new one each draw tells the list that something changed, so it does extra work to check its rows. My count only checked the rows, which `memo` saved. The React Native docs say: move `renderItem` out of the JSX and wrap it "in a `useCallback` hook".

Also stable: do not create objects in the row props, like `style={{ margin: 8 }}`. Use `StyleSheet.create` outside the component.

Source: [Optimizing FlatList configuration](https://reactnative.dev/docs/optimizing-flatlist-configuration), opened 2026-12-05.

</details>

## 4. Step 3: a cheap selected row

The user taps a product to select it. You pass the selected id to every row so each can check "am I selected?".

```mermaid
graph TB
    A["selectedId changes<br/>from 2 to 5"] --> B["every row gets<br/>a new selectedId prop"]
    B --> C["10 of 10 rows draw"]
    C ~~~ D["selectedId changes<br/>from 2 to 5"]
    D --> E["each row gets<br/>isSelected true or false"]
    E --> F["only rows 2 and 5<br/>see a change"]
```

<details class="guess"><summary>🤔 Guess: with `isSelected={item.id === selectedId}`, how many rows draw when the selection moves? Press to check.</summary>

**2 of 10.** Row 2 goes from true to false, row 5 from false to true. The other 8 get `false` again, the same as before, so `memo` skips them. With `selectedId` passed to every row: 10 of 10.

</details>

> **Remember:** give each row only what it needs, like `isSelected`, not the shared `selectedId`. Then a change draws two rows, not all.

<details class="more"><summary>📖 More detail: extraData</summary>

FlatList only draws again when its props change. If `renderItem` reads something that is not in `data` (like `selectedId`), pass it as `extraData={selectedId}` so the list knows. If `renderItem` is a `useCallback` that lists `selectedId` in its dependency list, it changes too, and that also tells the list.

</details>

## 5. Step 4: fixed height rows

When every row has the same height, you can tell the list where each row is. Then it does not have to measure rows as they appear.

```jsx
const ROW = 72;
const getItemLayout = (_, index) => ({
  length: ROW,
  offset: ROW * index,
  index,
});
```

<details class="guess"><summary>🤔 Guess: with rows of 72 points, where does row 10 start? Press to check.</summary>

At **720**. Row 0 starts at 0, row 1 at 72, so row `i` starts at `72 * i`. With this, `scrollToIndex` can jump straight to row 500 without drawing the rows before it.

</details>

> **Remember:** with fixed height rows, `getItemLayout` tells the list each row's place, so it skips measuring.

<details class="more"><summary>📖 More detail: separators and the list defaults</summary>

With a separator of `S` points between rows, the step is `ROW + S`: `offset: (ROW + S) * index`. The practice exercise has this case.

The FlatList defaults from the docs: `initialNumToRender` 10, `maxToRenderPerBatch` 10, `windowSize` 21 (10 screens above, 10 below, and the current one). In my run the first draw mounted 10 of 1,000 rows. Lesson [04](04-lists-and-flatlist.md) explains the window.

</details>

## 6. Step 5: no heavy work inside a row

Each row shows a price like `Rp 150.000`. The row makes a new formatter every time it draws.

```jsx
// slow: inside the row
const price = new Intl.NumberFormat(
  "id-ID", { style: "currency",
  currency: "IDR" }).format(item.price);

// fast: once, outside the component
const idr = new Intl.NumberFormat(
  "id-ID", { style: "currency",
  currency: "IDR" });
```

| 2,000 prices | Time |
|---|---|
| a new formatter each time | about 80 ms |
| one shared formatter | about 1 ms |

<details class="guess"><summary>🤔 Guess: why is making the formatter so much slower than using it? Press to check.</summary>

Making an `Intl.NumberFormat` loads the rules for that language and currency. Using one only formats a number. Make it once, outside the component, and reuse it. The same goes for date formatters and big `.filter` or `.sort` calls inside rows.

</details>

> **Remember:** a row draws many times. Move setup work (formatters, sorting, filtering) out of the row.

<details class="more"><summary>📖 More detail: where the numbers come from</summary>

Measured in Node 26 on a laptop (checked 2026-12-05). A phone is slower, so the gap matters more there. The output was `Rp 150.000`.

If the data needs work before it shows (sorting, grouping), do it once with `useMemo` on the whole list, not in each row.

</details>

## 7. Step 6a: FlashList

FlashList (from Shopify) is a drop in replacement for FlatList. Instead of making a new row as you scroll, it **reuses** (recycles) a row that left the screen for the next item.

```jsx
import { FlashList } from
  "@shopify/flash-list";

<FlashList
  data={products}
  keyExtractor={(p) => p.id}
  renderItem={renderItem}
/>
```

<details class="guess"><summary>🤔 Guess: a row keeps a local `useState` for "quantity". What can go wrong with recycling? Press to check.</summary>

When the row is reused for another product, its state comes along. Product 30 can show the quantity typed in product 3. Keep row state in the data (or a store keyed by id), or use FlashList's `useRecyclingState`, which resets when the item changes.

</details>

> **Remember:** FlashList reuses rows as you scroll. Keep row state outside the row, or use `useRecyclingState`.

<details class="more"><summary>📖 More detail: FlashList v2 facts</summary>

- The docs are for version 2.x. It says it is built for React Native's New Architecture. Version 1 docs are a separate link for the old architecture.
- `estimatedItemSize` is "No longer used" in v2: "FlashList does not ask for any estimates."
- `maxItemsInRecyclePool` limits how many reused rows it keeps.
- The steps 1 to 5 above still apply. A slow row is slow in any list.

Sources: [FlashList docs](https://shopify.github.io/flash-list/docs/) and [v2 changes](https://shopify.github.io/flash-list/docs/v2-changes), opened 2026-12-05. I did not measure FlashList myself: it needs a real phone.

</details>

## 8. Step 6b: cached images

Product photos are often the heaviest part of a list. `expo-image` keeps images on disk and in memory, and shows a placeholder while they load.

```jsx
import { Image } from "expo-image";

<Image
  source={{ uri: item.imageUrl }}
  placeholder={{ blurhash: item.blur }}
  cachePolicy="memory-disk"
  recyclingKey={item.id}
  style={styles.photo}
/>
```

<details class="guess"><summary>🤔 Guess: why `recyclingKey` in a FlashList? Press to check.</summary>

A recycled row still shows the **old** photo for a moment while the new one loads. `recyclingKey={item.id}` tells the image that the item changed, so it clears the old picture. The docs say it is "especially useful" for views like FlashList.

</details>

> **Remember:** use a cached image component, a small placeholder, and `recyclingKey` in recycled lists.

<details class="more"><summary>📖 More detail: cache options</summary>

- `cachePolicy`: `'none'`, `'disk'` (the default), `'memory'`, `'memory-disk'`.
- Placeholders: BlurHash or ThumbHash. A BlurHash is a short text that draws a blurry preview.
- Also ask the server for images close to the size you show. A 2,000 pixel photo in a 72 point row wastes download and memory.
- The React Native FlatList page suggests community packages for cached images. It does not mention expo-image.

Source: [expo-image](https://docs.expo.dev/versions/latest/sdk/image/), opened 2026-12-05.

</details>

## 9. Why it matters and what it costs

- **Without it:** each tap draws every visible row, rows do slow setup work, and photos download again. Scrolling stutters and taps lag.
- **With it:** a tap draws one or two rows, the list knows where rows are, and photos come from the cache.
- **The cost:** `memo` and `useCallback` add code and are easy to break with one inline prop. FlashList recycling needs row state outside the row. Measure in a release build before and after (lesson [10](10-performance-on-mobile.md)).

## 10. Watch and play

Each link was opened on 2026-12-05. For the videos I checked only the title and channel, not the whole video.

- **Play with it:** [Step page: who draws in the list](visuals/25-list-rows.html) - guess how many rows draw in each tab.
- **Video:** [FlatList is killing the performance of your app](https://www.youtube.com/watch?v=1l5Pn4VbnO4) notJust.dev - FlatList against FlashList.
- **Video:** [FlashList, make your lists faster now](https://www.youtube.com/watch?v=BrYxGrE9sW8) Callstack, React Native EU 2022 - how recycling works. An older talk, about v1.
- **Video:** [Render 10,000 Items Smoothly in FlatList](https://www.youtube.com/watch?v=37MGZeW5GQQ) Sujan Anand - the FlatList props in practice.
- **Read:** [Optimizing FlatList configuration](https://reactnative.dev/docs/optimizing-flatlist-configuration) - every prop in this lesson, with defaults.
- **Read:** [FlashList v2 changes](https://shopify.github.io/flash-list/docs/v2-changes) - what changed from v1.

## 11. Practice

**A. Predict the output** (write your answer before opening)

```jsx
const Row = memo(ProductRow);
const onAdd = useCallback(add, []);
const renderItem = useCallback(
  ({ item }) => (
    <Row item={item} onAdd={onAdd}
      isSelected={item.id === selected}
      style={{ padding: 12 }} />
  ), [onAdd, selected]);
```

10 rows are mounted. The selection moves from product 2 to product 5. How many rows draw again?

<details><summary>Answer</summary>

**All 10.** `isSelected` is right, but each row also gets a new `style={{ padding: 12 }}` object, so `memo` sees a changed prop. Move the style to `StyleSheet.create` outside the component, and only 2 rows draw. Measured: 10 of 10 with the inline style, 2 of 10 with `StyleSheet.create`.

</details>

**B. Fix the bug**

Fix this screen. Name each change and what it fixes.

```jsx
function Products({ products }) {
  const [cart, setCart] = useState([]);
  const [selected, setSelected] = useState(null);
  return (
    <FlatList
      data={products}
      renderItem={({ item, index }) => (
        <ProductRow
          key={index}
          item={item}
          selected={selected}
          onPress={() => setSelected(item.id)}
          onAdd={() => setCart([...cart, item.id])}
        />
      )}
    />
  );
}
```

<details><summary>One possible answer</summary>

```jsx
const ROW = 72;
const getItemLayout = (_, index) => ({
  length: ROW, offset: ROW * index, index,
});
const Row = memo(ProductRow);

function Products({ products }) {
  const [cart, setCart] = useState([]);
  const [selected, setSelected] = useState(null);
  // stable: the same function every draw
  const onPress = useCallback((id) => setSelected(id), []);
  // functional update: no need to read cart here
  const onAdd = useCallback(
    (id) => setCart((c) => [...c, id]), []);
  const renderItem = useCallback(
    ({ item }) => (
      <Row item={item}
        isSelected={item.id === selected}
        onPress={onPress} onAdd={onAdd} />
    ), [selected, onPress, onAdd]);
  return (
    <FlatList
      data={products}
      keyExtractor={(p) => p.id}
      renderItem={renderItem}
      getItemLayout={getItemLayout}
    />
  );
}
```

1. `keyExtractor` with the id, not `key={index}`: rows keep their identity.
2. `memo` on the row and `useCallback` on `onPress` and `onAdd`: rows skip when the cart changes. `setCart((c) => ...)` removes the need to read `cart`, so `onAdd` never changes.
3. `isSelected` instead of `selected`: a new selection draws two rows, not all.
4. `getItemLayout`, if the rows really are 72 points high.
5. The row now calls `onPress(item.id)` and `onAdd(item.id)` itself.

</details>

**C. Write it yourself**

Open [practice/25-list-helpers.mjs](practice/25-list-helpers.mjs). It is plain JavaScript. You write:

1. `makeGetItemLayout(rowHeight, separatorHeight)`: returns a `getItemLayout` function.
2. `rowsThatChange(ids, oldSelected, newSelected)`: the ids whose `isSelected` changed.
3. `priceFormatter(locale, currency)`: a formatter cache that makes each `Intl.NumberFormat` only once.

Run `node --test learn/react-native/practice/25-list-helpers.test.mjs`. It fails at first. Make it pass.

<details><summary>One possible answer</summary>

```js
export function makeGetItemLayout(rowHeight, separatorHeight = 0) {
  const step = rowHeight + separatorHeight;
  return (_data, index) => ({
    length: rowHeight,
    offset: step * index,
    index,
  });
}

export function rowsThatChange(ids, oldSelected, newSelected) {
  return ids.filter(
    (id) => (id === oldSelected) !== (id === newSelected)
  );
}

const formatters = new Map();

export function priceFormatter(locale, currency) {
  const key = locale + "|" + currency;
  if (!formatters.has(key)) {
    formatters.set(
      key,
      new Intl.NumberFormat(locale, { style: "currency", currency })
    );
  }
  return formatters.get(key);
}
```

Checked: the tests fail on the stub (10 of 10) and pass with this answer (10 of 10).

</details>

## 12. Interview question

**Q:** Our product list in React Native stutters when you scroll and lags when you add to cart. Walk me through how you fix it.

<details><summary>A strong answer, in four parts</summary>

1. **Problem:** first I measure in a release build with the perf monitor, to see if the JavaScript thread or the UI thread drops frames. A lag on tap is usually too many rows drawing again. A stutter on scroll is usually heavy rows, images or blank cells.
2. **How it works:** I give `keyExtractor` the item id. I put the row in `memo` and pass only stable props: functions in `useCallback`, styles from `StyleSheet.create`, and `isSelected` instead of the shared selected id, so a change draws one or two rows. With fixed row heights I add `getItemLayout`. I move setup work like formatters out of the row. Then I move to FlashList v2, and use `expo-image` with caching, a placeholder and `recyclingKey`.
3. **Tradeoff:** `memo` and `useCallback` add code and break silently with one inline prop. FlashList recycling means row state must live outside the row. Bigger `windowSize` values mean less blank space but more memory.
4. **My example:** an idea, not a fact about my projects: a product list in a Shopify store app like ZWS is exactly this screen: photos, prices in a currency format, and an add to cart button. I will replace this with what I really did after I check the code.

</details>

## 13. Explain it back

Close this file. Explain how you fix a slow React Native list, in 4 parts (problem, how, tradeoff, my example). Draw card 1's six steps from memory. Then write your best version below and run `/explain-check react native list performance` or ask the `explain-coach` agent to review it.

### My explanation

<write here>

### Coach feedback

<the explain-coach agent writes here>

## 14. Review questions (day 1, 3, 7, 21)

1. Why fix the rows before you swap FlatList for FlashList?
2. The rows are in `memo` but still draw on every tap. Name two likely causes.
3. Why does `isSelected` draw fewer rows than passing `selectedId`?
4. Draw card 1 from memory: the six steps in order.

<details><summary>Answers</summary>

1. Any list draws your rows. If a row is slow or draws on every tap, a faster list still draws it.
2. A new function prop (no `useCallback`), or a new object prop like `style={{}}`.
3. Only two rows get a different value (the old and the new selected). The other rows get `false` again, so `memo` skips them.
4. Stable keys, rows that skip drawing, cheap selection, fixed height with `getItemLayout`, no heavy work in rows, FlashList and cached images.

</details>

## 15. Go deeper (optional)

Open these when you are ready. None of them is needed for the cards above.

<details><summary>More list props, React Compiler, versions</summary>

- **`removeClippedSubviews`:** detaches rows outside the screen. It is `true` by default on Android and `false` on iOS. It can cause missing content in some layouts, so test it.
- **`onEndReached`:** load the next page when the user is near the end. Pair it with a cursor from the API, not an offset.
- **React Compiler** works in React Native too (Expo has a setting for it). It adds the `memo` and `useCallback` caching for you, as React lesson [13](../react/13-performance.md) measured on the web. It does not fix heavy work in rows or images.
- **Versions:** checked on 2026-12-05 with React 19.3.1, react-native-web 0.21.4 (which runs React Native's list code in a browser) and jsdom 31.0.1. FlatList docs version 0.88, FlashList docs 2.x, expo-image docs for SDK 58.

</details>

## Connected lessons

- [Lists and FlatList](04-lists-and-flatlist.md) - the window, `windowSize` and blank areas.
- [Performance on mobile](10-performance-on-mobile.md) - the frame budget, measuring, and why `memo` needs stable props.
- [React 13, Performance](../react/13-performance.md) - the same tools on the web.
- [Offline storage](09-offline-storage.md) - where to keep data so the list shows fast at start.
