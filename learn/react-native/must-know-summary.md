# React Native: what to know first

**Written:** 2026-11-25, updated 2026-11-27 · **For:** Software Engineer and Senior Software Engineer interviews · **Source:** [React Native interview guide](react-native-interview-guide.md) and 14 lessons (01 to 11, 14, 15, 17)

This page is a short map of what interviewers ask about React Native. You worked on mobile apps, so expect questions about your own experience first. Use these lines to explain what you already did.

**How to read the stars.** This is my judgement of how often each topic is asked.

- ★★★ Asked in almost every React Native interview.
- ★★ Often asked.
- ★ For depth.

## ★★★ Learn these first

| Topic | Say this in the interview | Common trap |
|---|---|---|
| How React Native works ([lesson 01](01-how-react-native-works.md)) | There is no browser or DOM. Your JavaScript runs on the Hermes engine, and a native layer turns the React tree into real iOS and Android views. | "Bridge vs New Architecture" really asks how the JS to native handoff works. |
| New Architecture ([lesson 05](05-the-old-bridge-vs-the-new-architecture.md)) | JSI, Fabric and TurboModules replace the old bridge. React Native 0.82 (Oct 2025) removed the old bridge, so there is one architecture now. | Do not describe the old bridge as the current way. |
| Lists: FlatList vs ScrollView ([lesson 04](04-lists-and-flatlist.md)) | `ScrollView` renders everything, so use it for short content. `FlatList` renders only what is near the screen. FlashList is faster for big lists. | Set `keyExtractor`, avoid inline functions in `renderItem`, and use `getItemLayout` when heights are fixed. |
| Flexbox ([lesson 11](11-flexbox-layout.md)) | Flexbox is the only layout system. The default `flexDirection` is `column`, the opposite of the web's `row`. | No CSS files and no cascade. Units are plain numbers. |
| Expo vs bare ([lesson 07](07-expo-vs-bare.md)) | Expo gives speed and tooling (EAS). Bare gives full native control. With `prebuild` the gap is small now. | Say what your project used and why. |
| OTA updates ([lesson 08](08-over-the-air-updates.md)) | JavaScript and assets can ship over the air without store review. Native code cannot, ever. An update only goes to builds with the same `runtimeVersion`. | Know the risk: it skips the review gate, so you need a way to roll back. The guide says Microsoft's hosted CodePush (App Center) was retired in March 2025, so Expo Update is the usual path (I could not re-check that date on 2026-11-27). |

## ★★ Learn these second

| Topic | Say this in the interview |
|---|---|
| Animations ([lesson 14](14-animated-api.md), [lesson 15](15-reanimated.md)) | `Animated` with `useNativeDriver: true` runs on the native side. Reanimated runs worklets on the UI thread, so animations stay smooth even when JS is busy. |
| Core components and styling ([lesson 02](02-core-components-and-styling.md)) | `View`, `Text`, `Image`, `ScrollView`, `TextInput` and `Pressable` become real native views. Styles are JavaScript objects with camelCase names and plain numbers. Only text inherits styles, and only inside `Text`. |
| Hermes ([lesson 06](06-hermes.md)) | The default JavaScript engine. JavaScript is compiled to bytecode at build time, so the app starts faster and uses less memory. Hermes V1 became the default in React Native 0.84. |
| Navigation ([lesson 03](03-navigation.md)) | There is no browser URL. Deep links map to screens. React Navigation is low level and works in bare. Expo Router is file based and sits on top of it. |
| Storage ([lesson 09](09-offline-storage.md)) | AsyncStorage for simple data. MMKV is much faster but not for secrets. SecureStore or Keychain is the only right place for tokens. |
| Offline first | Save locally first, sync later, and decide how to resolve conflicts. |
| Performance debugging ([lesson 10](10-performance-on-mobile.md)) | Use React Native DevTools (Flipper is dead). Look for list re-renders, big JS work on the main thread, and large images. |
| Fixing a slow list ([lesson 25](25-performance-coding.md)) | Fix the rows before the list: `keyExtractor` with the id, `memo` rows with stable props (`useCallback`, `StyleSheet`), `isSelected` instead of the shared selected id (2 rows draw, not 10), `getItemLayout` for fixed heights, formatters outside rows, then FlashList v2 and `expo-image` with `recyclingKey`. |
| Forms and regex ([lesson 17](17-regex-for-forms.md)) | Know how to format `1234567` as `1.234.567` and how to validate email and password fields. |

## ★ For depth

- Native modules and platform-specific code (`Platform.select`, `.ios.js` and `.android.js` files).
- The release process: store builds take days (review). OTA takes minutes.
- Real cases to cite are in the guide: Discord (shares about 98% of code), Shopify (built FlashList), Coinbase (moved to RN), Airbnb (moved away in 2018, and RN has changed a lot since).

## The 6 questions most likely to come up

The answer is short and is the one to say out loud first. Open the lesson in brackets when you need the full picture.

| # | Question | Short answer |
|---|---|---|
| 1 | "Explain the React Native bridge vs the New Architecture." (lesson 01, 05) | The old bridge passed messages between JavaScript and native code, asynchronously. The New Architecture replaces it with JSI (JavaScript talks to native directly), Fabric (the new renderer) and TurboModules (native modules). React Native 0.82 (Oct 2025) removed the old bridge, so there is only one architecture now. Do not describe the old bridge as the current way. |
| 2 | "FlatList or ScrollView? What props matter?" (lesson 04) | `ScrollView` renders everything at once, so use it for short content. `FlatList` renders only what is near the screen. FlashList is faster for big lists. Set `keyExtractor`, avoid inline functions in `renderItem`, and use `getItemLayout` when the heights are fixed. |
| 3 | "Expo or bare React Native?" (lesson 07) | Expo gives speed and tooling (EAS builds, updates). Bare gives full native control. With `prebuild` the gap is small now, because Expo can make the native folders for you. Say what your project used and why. |
| 4 | "How does an OTA update work, and what are its limits?" (lesson 08) | JavaScript and assets can ship over the air without store review. Native code cannot, ever. An update only goes to builds with the same `runtimeVersion`. The risk is that it skips the review gate, so you need a way to roll back. Store builds take days, an OTA update takes minutes. |
| 5 | "How would you debug jank in a production app?" (lesson 10) | Use React Native DevTools (Flipper is dead). Look for three things: list re-renders, big JavaScript work that blocks the thread, and large images. For animations, use the native driver or Reanimated, so they run off the JavaScript thread. |
| 6 | "How does navigation and deep linking work with no URL?" (lesson 03) | There is no browser URL, so screens are registered by name. A deep link maps a link pattern to a screen. React Navigation is low level and works in bare. Expo Router is file based and sits on top of it. |

## Honest notes

- Lessons 01 to 11, 14, 15 and 17 exist. Lessons 12, 13, 16 and 18 to 27 are still planned, so those topics come from the guide. The guide's facts (RN 0.82, Flipper, CodePush) were checked in 2025 and 2026. Re-check before an interview if the version matters.
- You built ZWS and the DBO mobile app. Only tell stories with facts you can state yourself. Use `/project-story` to prepare them.
