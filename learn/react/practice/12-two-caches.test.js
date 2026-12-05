const test = require("node:test");
const assert = require("node:assert");
const { keyCache, normalizedCache } = require("./12-two-caches");

// ---------- Task 1: keyCache ----------

test("set then get gives the value back", () => {
  const c = keyCache();
  c.set(["user"], { name: "Ann" });
  assert.deepStrictEqual(c.get(["user"]), { name: "Ann" });
  assert.strictEqual(c.get(["nothing"]), undefined);
});

test("keys are compared by their text, not by the array object", () => {
  const c = keyCache();
  c.set(["post", 7], "seven");
  assert.strictEqual(c.get(["post", 7]), "seven");
  assert.strictEqual(c.get(["post", "7"]), undefined);
});

test("one copy per key: updating the post does not change the feed", () => {
  const c = keyCache();
  c.set(["feed"], [{ id: 7, likes: 10 }]);
  c.set(["post", 7], { id: 7, likes: 10 });
  c.set(["post", 7], { id: 7, likes: 11 });
  assert.strictEqual(c.get(["post", 7]).likes, 11);
  assert.strictEqual(c.get(["feed"])[0].likes, 10);
});

test("a new value is fresh, an unknown key counts as stale", () => {
  const c = keyCache();
  c.set(["feed"], []);
  assert.strictEqual(c.isStale(["feed"]), false);
  assert.strictEqual(c.isStale(["other"]), true);
});

test("invalidate marks every key with that prefix, and only those", () => {
  const c = keyCache();
  c.set(["post"], "all");
  c.set(["post", 7], "seven");
  c.set(["post", 8], "eight");
  c.set(["feed"], "feed");
  c.set(["posts"], "a different word");
  c.invalidate(["post"]);
  assert.strictEqual(c.isStale(["post"]), true);
  assert.strictEqual(c.isStale(["post", 7]), true);
  assert.strictEqual(c.isStale(["post", 8]), true);
  assert.strictEqual(c.isStale(["feed"]), false);
  assert.strictEqual(c.isStale(["posts"]), false);
});

test("invalidate keeps the old value (stale but still shown)", () => {
  const c = keyCache();
  c.set(["feed"], "old feed");
  c.invalidate(["feed"]);
  assert.strictEqual(c.get(["feed"]), "old feed");
});

test("set after invalidate makes the key fresh again", () => {
  const c = keyCache();
  c.set(["feed"], "old");
  c.invalidate(["feed"]);
  c.set(["feed"], "new");
  assert.strictEqual(c.isStale(["feed"]), false);
});

// ---------- Task 2: normalizedCache ----------

const feed = () => ({ feed: [{ __typename: "Post", id: 7, likes: 10 }, { __typename: "Post", id: 8, likes: 3 }] });

test("each object is stored once, by type and id", () => {
  const c = normalizedCache();
  c.write("feed", feed());
  c.write("post7", { post: { __typename: "Post", id: 7, likes: 10 } });
  assert.deepStrictEqual(c.ids().sort(), ["Post:7", "Post:8"]);
});

test("read builds the answer back", () => {
  const c = normalizedCache();
  c.write("feed", feed());
  assert.deepStrictEqual(c.read("feed"), feed());
  assert.strictEqual(c.read("nothing"), undefined);
});

test("one change shows in every answer", () => {
  const c = normalizedCache();
  c.write("feed", feed());
  c.write("post7", { post: { __typename: "Post", id: 7, likes: 10 } });
  c.write("post7", { post: { __typename: "Post", id: 7, likes: 11 } });
  assert.strictEqual(c.read("post7").post.likes, 11);
  assert.strictEqual(c.read("feed").feed[0].likes, 11);
  assert.strictEqual(c.read("feed").feed[1].likes, 3);
});

test("new fields win, old fields that are missing stay", () => {
  const c = normalizedCache();
  c.write("a", { post: { __typename: "Post", id: 7, likes: 10, title: "Hello" } });
  c.write("b", { post: { __typename: "Post", id: 7, likes: 12 } });
  assert.deepStrictEqual(c.read("a").post, { __typename: "Post", id: 7, likes: 12, title: "Hello" });
});

test("nested objects are stored by id too", () => {
  const c = normalizedCache();
  c.write("feed", { feed: [{ __typename: "Post", id: 7, author: { __typename: "User", id: 1, name: "Ann" } }] });
  c.write("me", { me: { __typename: "User", id: 1, name: "Ann B" } });
  assert.ok(c.ids().includes("User:1"));
  assert.strictEqual(c.read("feed").feed[0].author.name, "Ann B");
});

test("objects without an id are kept inside their answer", () => {
  const c = normalizedCache();
  c.write("stats", { stats: { total: 5, today: 2 } });
  assert.deepStrictEqual(c.read("stats"), { stats: { total: 5, today: 2 } });
  assert.deepStrictEqual(c.ids(), []);
});
