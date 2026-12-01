// Lesson 02: Props and state. Do the tasks, then run:
//   node --test learn/react/practice/02-props-and-state.test.js
//
// No React needed. You build a tiny model of the same idea:
//   the PARENT (Cart) owns the state and hands props down,
//   the CHILD (Picker) only reads props and calls a callback to ask for a change.

// 1. totalFor(qty, price)
//    The total is a DERIVED value: you can calculate it, so it is not stored.
//    Return qty times price.
function totalFor(qty, price) {
  // TODO
}

// 2. createPicker(props)
//    props is { qty, onChange }. It is read only: never change it.
//    Return an object with:
//      qty         the same number as props.qty
//      increment() calls props.onChange(props.qty + 1)
//      decrement() calls props.onChange(props.qty - 1), but only when props.qty is above 1.
//                  At 1 it does nothing.
//    The picker never changes its own qty. It only asks the parent through onChange.
function createPicker(props) {
  // TODO
}

// 3. createCart({ price })
//    The parent. It OWNS the state: { qty: 1 } to begin with.
//    Return an object with:
//      getState()  a copy of the state: { qty }. Do not put the total in the state.
//      render()    a fresh { picker, total } made from the CURRENT state:
//                    picker = createPicker with the current qty and an onChange that saves the new qty
//                    total  = totalFor(current qty, price)
//    A picker made earlier keeps its old qty. A new render() gives a new picker with the new qty.
//    Two carts must not share state.
function createCart({ price }) {
  // TODO
}

module.exports = { totalFor, createPicker, createCart };
