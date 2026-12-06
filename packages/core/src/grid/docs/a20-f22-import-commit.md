# GRID-A20-F22 Import commit modes with undo

`grid.previewImport(rows, options)` returns the diff summary and changes nothing. `grid.commitImport(rows, options)` applies it as one `batch` (one history entry when the `history` option is on). `grid.undoImport()` reverts the last import and returns `false` when unavailable. `grid.getImportUndoState()` returns `{ available, reason? }`. Pure helper: `planImportCommit(currentRows, incoming, options)`.

Options: `mode: 'append' | 'replace' | 'upsert'`, `keyField`, `upsertFields`, `keyMatch`.

- `append`: every incoming row is inserted after the current rows.
- `replace`: current rows are deleted and incoming rows inserted (`deleted` = number of current rows). With `keyField`, matching rows are updated or kept and only unmatched current rows are deleted.
- `upsert`: requires `keyField`. Matched rows are updated in place (order kept), new rows appended. Throws `ImportCommitError` with code `duplicate-keys` (and `keys`) when the file repeats a key, `missing-key-field` without `keyField`, `missing-keys` when a file row has an empty key.
- `upsertFields` limits which columns are written; other fields keep the current value. A row whose listed fields already match counts as `unchanged`.
- `keyMatch`: `'string'` (default, `String(value)`: `1` matches `'1'`, not `'001'`), `'number'` (`'001'` matches `1`), `'strict'` (type and value), or a normalizer function.

Summary: `{ mode, inserted, updated, unchanged, deleted, insertedIds, updatedIds, deletedIds, changedRowIds }`. In `previewImport` inserted ids are placeholders (`new:0`); `commitImport` returns the real ids (from `getRowId`).

Event `importCommitted` carries the summary plus `remote`.

Undo: the grid keeps its own snapshot, so undo works without `history`; with `history`, Ctrl/Cmd+Z undoes the import as one step. Undo restores rows, order and selection. Edits to rows the import did not touch are kept. Undo becomes unavailable (reason in `getImportUndoState().reason`) when a row the import inserted or updated was edited or removed afterwards, or a deleted row was added again.

Server-side data sources (remote row model or a non-client `DataSource`): no local mutation; the `onBatchChange({ mode, inserted, updated, deleted })` option receives the request, `importCommitted` is emitted with `remote: true`, and undo is unavailable. Diffs use the rows loaded locally.

Limits: one undo level for the dedicated snapshot (the last import); selection restore is by row id.
