## Checkbox and switch editor (GRID-A14-F07)

`createBooleanEditor(api, { columns, singleClickToggle, bulkToggle,
getSelectedRowIds, onCellValueChanged, onAnnounce })` edits boolean cells
without an edit mode. Each column takes `editor` (`'checkbox'` default or
`'switch'`), `triState`, `trueValue`, `falseValue` and `editable`.

`handleKey(event, rowId, columnId)` toggles on Space and returns true when it
handled the key. `click(rowId, columnId, event)` toggles only with
`singleClickToggle`, and ignores a click whose `detail` is above 1, so a
double-click toggles once. `toggle` is the programmatic equivalent. A
read-only column (`editable: false`) shows its state and never changes.

Cycles: without `triState`, checked and unchecked alternate. With `triState`
(checkbox only) the order is checked, unchecked, indeterminate (`null`),
checked. `trueValue` and `falseValue` are written to the data instead of
booleans (for example `'Y'` and `'N'`). A data value that matches neither is
shown as unchecked, or as indeterminate with `triState`; the next toggle
checks it. `onCellValueChanged({ rowId, columnId, oldValue, newValue })` fires
once per changed cell.

Space toggles only the focused row unless `bulkToggle` is on and the row is
part of a selection of several rows: then every selected row of the column is
set to the same new value in one commit.

`getAria` returns `role` (`checkbox` or `switch`), `aria-checked` (`true`,
`false` or `mixed`, never mixed for a switch) and `aria-readonly`.
`onAnnounce` receives polite text such as "Beta: mixed".
