// Lesson 25: Performance coding. Three helpers for a fast product list, in plain JavaScript.
// Run the tests with:
//   node --test learn/react-native/practice/25-list-helpers.test.mjs

// Task 1: makeGetItemLayout(rowHeight, separatorHeight)
// Returns a function (data, index) => ({ length, offset, index }) for FlatList's getItemLayout.
//   length   the row's own height (rowHeight)
//   offset   where the row starts: every earlier row plus the separator after it
//   index    the index you got
// separatorHeight is optional. Without it, it is 0.
export function makeGetItemLayout(rowHeight, separatorHeight) {
  // your code here
}

// Task 2: rowsThatChange(ids, oldSelected, newSelected)
// Each row gets isSelected = (id === selectedId). Return the ids (in list order)
// whose isSelected value is different after the selection moves from oldSelected
// to newSelected. These are the only rows a memo row needs to draw again.
// oldSelected or newSelected can be null (nothing selected).
export function rowsThatChange(ids, oldSelected, newSelected) {
  // your code here
}

// Task 3: priceFormatter(locale, currency)
// Returns an Intl.NumberFormat with { style: "currency", currency }.
// Make each one only ONCE: calling it again with the same locale and currency
// gives back the very same object. Different arguments give a different object.
export function priceFormatter(locale, currency) {
  // your code here
}
