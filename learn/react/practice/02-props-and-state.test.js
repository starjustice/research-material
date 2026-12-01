const test = require("node:test");
const assert = require("node:assert");
const { totalFor, createPicker, createCart } = require("./02-props-and-state");

test("totalFor calculates qty times price", () => {
  assert.strictEqual(totalFor(3, 5), 15);
  assert.strictEqual(totalFor(0, 5), 0);
});

test("increment asks the parent for qty + 1", () => {
  const asked = [];
  const picker = createPicker({ qty: 2, onChange: (n) => asked.push(n) });
  picker.increment();
  assert.deepStrictEqual(asked, [3]);
});

test("decrement asks the parent for qty - 1", () => {
  const asked = [];
  const picker = createPicker({ qty: 4, onChange: (n) => asked.push(n) });
  picker.decrement();
  assert.deepStrictEqual(asked, [3]);
});

test("decrement does nothing at 1", () => {
  const asked = [];
  const picker = createPicker({ qty: 1, onChange: (n) => asked.push(n) });
  picker.decrement();
  assert.deepStrictEqual(asked, []);
});

test("the picker never changes its own qty or its props", () => {
  const props = Object.freeze({ qty: 2, onChange: () => {} });
  const picker = createPicker(props);
  picker.increment();
  picker.decrement();
  assert.strictEqual(picker.qty, 2);
  assert.strictEqual(props.qty, 2);
});

test("a new cart starts at qty 1 and the total is one price", () => {
  const cart = createCart({ price: 5 });
  assert.deepStrictEqual(cart.getState(), { qty: 1 });
  const view = cart.render();
  assert.strictEqual(view.picker.qty, 1);
  assert.strictEqual(view.total, 5);
});

test("data down, events up: a click changes the cart, then the next render shows it", () => {
  const cart = createCart({ price: 5 });
  const first = cart.render();
  first.picker.increment();
  assert.strictEqual(cart.getState().qty, 2);
  assert.strictEqual(first.picker.qty, 1, "the old picker keeps its old props");
  const second = cart.render();
  assert.strictEqual(second.picker.qty, 2);
  assert.strictEqual(second.total, 10);
});

test("the state holds only qty, because the total is derived", () => {
  const cart = createCart({ price: 5 });
  cart.render().picker.increment();
  assert.deepStrictEqual(Object.keys(cart.getState()), ["qty"]);
});

test("getState returns a copy, so changing it does not change the cart", () => {
  const cart = createCart({ price: 5 });
  const copy = cart.getState();
  copy.qty = 99;
  assert.strictEqual(cart.getState().qty, 1);
});

test("two carts do not share state", () => {
  const a = createCart({ price: 5 });
  const b = createCart({ price: 5 });
  a.render().picker.increment();
  assert.strictEqual(a.getState().qty, 2);
  assert.strictEqual(b.getState().qty, 1);
});
