## Row delete (GRID-A14-F23)

`createRowDelete(api, { softDelete, deleteKey, undoTimeoutMs, confirmDelete,
isRowReadOnly, rowAdd, editing, onBeforeRowsDelete, onRowsDeleted,
onRowsRestored, onAnnounce })` deletes one or more rows by id.

`deleteRows(ids)` resolves to `{ deleted, removedNew, skipped, cancelled, soft }`.
Unknown, read-only and already deleted ids are skipped and reported. The
before handler (`onBeforeRowsDelete`) can veto with `event.cancel()` or by
returning `false`, and `confirmDelete(context)` may be async. Both run before
anything changes.

**Soft delete** (default) marks rows. They stay in the grid with the class
`war-row--deleted` (`getRowClass`), are read-only (`isRowReadOnly`) and appear in
`getChanges()` with `type: 'delete'`. `acceptDeletes()` removes them for good.
**Hard delete** (`softDelete: false`) removes rows now and keeps an undo entry
for `undoTimeoutMs` (default 8000; 0 makes it final).

`undoDelete()` restores the latest delete: soft rows are unmarked and hard rows
return to their original positions. Unsaved rows created with `createRowAdd`
(pass it as `rowAdd`) are dropped with no delete record and no undo. An open
editor in a deleted row is cancelled when `editing` is supplied.

`handleKeydown({ key, inEditor })` deletes the selected rows, or the focused
row, when the key equals `deleteKey` (default `Delete`) and focus is not in an
editor. Announce `onAnnounce` text in a polite live region. A renderer should
open the confirmation in a modal dialog with focus on the safe Cancel action.
