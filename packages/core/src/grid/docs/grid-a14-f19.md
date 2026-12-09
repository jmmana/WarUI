# Edit lifecycle events (GRID-A14-F19)

`createEditLifecycle(api, { columns, onBeforeEditStart, onEditStart,
onEditorValueChanging, onBeforeCommit, onCommit, onEditCancel, onEditEnd,
onError, announce })` wraps inline cell editing (`createCellEditing`) with a
fixed event sequence.

```
commit:  beforeEditStart -> editStart -> editorValueChanging* -> beforeCommit -> commit -> editEnd
cancel:  beforeEditStart -> editStart -> editorValueChanging* -> editCancel -> editEnd
```

Every payload has `type`, `rowId`, `columnId`, `row`, `oldValue`, `newValue`
and `source` (`api`, `keyboard`, `pointer` or `blur`). `editEnd` adds `reason`.

- `event.preventDefault()` on `beforeEditStart` stops the editor from opening.
- `event.preventDefault()` on `beforeCommit` keeps the editor open.
- `event.setValue(value)` on `beforeCommit` replaces the value that is stored;
  `event.newValue` reflects it and the `commit` payload carries it.
- A vetoed edit calls `announce(text)`; route it to a polite live region.

Methods: `startEditing(rowId, columnId, source?)`, `setEditorValue(text, source?)`,
`commit(source?)`, `cancel(source?)`, `setCellValue(rowId, columnId, value)`,
`isEditing()` and `getEditingCell()`. Programmatic calls default to
`source: 'api'`. `setCellValue` runs the whole sequence and cancels when the
commit is vetoed. Non-editable cells emit no events.

## Edge cases

- **Re-entrancy:** calls to `startEditing`, `commit`, `cancel` or
  `setEditorValue` from inside a handler are queued, return `false`, and run in
  order after the current operation finishes. Starting another cell commits the
  running edit first, with its own events.
- **Throwing handlers:** the error goes to `onError` (default `console.error`),
  never vetoes, and the sequence continues.
- **Invalid number:** a number cell whose text is not numeric stays open and
  emits no `commit`.
- **Row removed mid-edit:** `editCancel` and `editEnd` are emitted with source `api`.
- Values written back are text or numbers; `setValue` should return those.

The core has no keyboard handling: renderers call these methods and pass the
trigger as `source`.
