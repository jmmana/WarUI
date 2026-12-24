---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` history: `setValueAsync` on a property, `history.asyncMode`, `war-history-operation-failed`, `setValue(path, value, { record })`, outside changes found by `refresh()` (`war-value-change` with source `external`), `history.onExternalConflict` and `war-history-conflict`.

Changed since 2.1.0-rc.1:

- `setValue()` no longer makes an undo step. Pass `{ record: true }` to record it. Inside a transaction it still records, unless `record: false`. `setProperty()` records as before.
- After `refresh()` finds a property changed outside, its steps stay and undo writes the recorded value (`keep`); before, the step was skipped.
- `undo()` and `redo()` do nothing while the grid is read-only.
- While `beforeChange` is pending, undo and redo wait for its answer.

Fixed: a commit that waited for `beforeChange` recorded the value from before the wait, so an undo could restore the wrong one. `commitTransaction()` without a transaction warns in development.
