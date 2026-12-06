# Row add (GRID-A14-F22)

`createRowAdd(api, { idField, defaultRowValues, getTempId, position,
startEditing, focusNewRow, focusColumnId, newRowPlaceholder, onRowAdded })`
inserts new rows with temporary ids and tracks them as pending adds. `idField`
(default `id`) must be the field the grid `getRowId` reads.

## Adding

`addRow(data?, position?)` inserts one row and returns `{ rowId, row, index }`.
`position` is `top` (default), `bottom`, `after-focused` (appends when nothing
is focused) or `{ afterRowId }` (unknown ids throw `GridConfigError`).
Values come from `defaultRowValues({ index, tempId })`, which runs for every new
row, then from `data`, which wins. The id is always the temporary id: `new-1`,
`new-2`, ... or the result of `getTempId()` (a collision throws).

`onRowAdded` receives `{ rowId, tempId, row, index, position, startEditing,
focusColumnId, announcement }`. The renderer opens the first editable cell when
`startEditing` is true and announces `announcement` in a polite live region.
Logical focus moves to the new row unless `focusNewRow` is false.

## States and changes

`rowState(rowId)` is `'new'` or `'saved'`. Render a visible marker (text or an
icon), not color alone. `getChanges()` lists each new row as `{ rowId, type:
'add', columnId: null, newValue: row }` and `isDirty(rowId?)` reports them.
`replaceTempId(tempId, serverId)` swaps the id once the server answers; the row
becomes saved and selection and focus follow. An id in use throws.
`acceptNewRows()` marks every new row saved.

## Cancel

`cancelNewRow(rowId)` removes a new row only if it was never edited (edits are
detected when the row object is replaced) and returns false otherwise.
`discardNewRow(rowId)` always removes it.

## Sort, filter and groups

New rows enter the source array, so sort and the grouping column order them
like any row. A filter can hide them, so use `getVisibleRows()`: the grid rows
plus new rows the pipeline hid (top rows first, others last). A new row joins
the group of its value in the grouping column; set it in `defaultRowValues`,
otherwise it lands in the blank group. Adding many rows costs one update each.

## Placeholder row

With `newRowPlaceholder`, `placeholderInput(columnId, value)` creates a real
row on the first non-empty value and updates it afterwards. `resetPlaceholder()`
ends the row so the next input creates another.

## Accessibility

Label the add button "Add row", move focus to the first editable cell of the new
row and announce "New row added" politely.
