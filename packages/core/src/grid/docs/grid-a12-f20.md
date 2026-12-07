## Range deletion (GRID-A12-F20)

`createRangeDelete(api, { selection, columns, rangeDelete, setValues,
isCellEditable, isEditing, onBeforeClear, onClear, onAnnounce })` clears the
selected cells. `selection` is any object with `getSelectedRanges()`, such as a
multi-range selection. `clearRange()` clears all ranges (overlapping cells
count once, ranges are clamped, so a full-column range works) and
`handleKeydown(event)` handles Delete and Backspace.

Each cleared cell takes `column.emptyValue`, which defaults to `null`. Use `''`
for text and a default value where one is needed. Read-only cells (`editable:
false`, utility columns, `isCellEditable` returning false) and computed columns
are never changed and are listed in `skipped`. Cells that already hold the
empty value are left alone.

`rangeDelete.validation` decides what happens to a `required` column whose
empty value is null, undefined or empty text: `skip-required` (default) leaves
those cells and clears the rest, `block-all` changes nothing and reports
`blocked`, `allow` clears them.

`rangeDelete.confirmThreshold` makes clears of more than N cells return
`needs-confirmation`. Show an `alertdialog` with focus trapped inside and call
`clearRange({ confirmed: true })` when the user accepts.

`onBeforeClear` (`range:beforeClear`) receives `{ cells, skipped }` and can
return `false` to cancel. `onClear` (`range:clear`) fires once after the write.
The write goes through `setValues(changes)` in one `api.batch`. With the grid
`history` option the clear is a single undo entry; undo calls `setValues` with
the previous values, so undo in last-in-first-out order.

`handleKeydown` returns `undefined` when the key is not handled: other keys,
modifier combinations, an empty selection, or while `isEditing()` is true, so
Backspace edits text in an open editor. Every result carries a message such as
"Cleared 4 cells. Skipped 2 cells (2 read-only)." for a polite live region.
