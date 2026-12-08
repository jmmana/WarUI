# Dirty indicators and change tracking (GRID-A14-F18)

`createChangeTracking(api, { trackChanges, dirtyIndicator, getRowId, columns,
onDirtyStateChanged, onCellValueChanged })` compares every tracked cell with its
original value. Originals are captured when the tracker is created and again by
`acceptChanges()`. Only columns bound to a `field` (no getter or expression)
are tracked. Pass the same `getRowId` as the grid.

## Equality

A cell is dirty only when its current value is not deeply equal to the original.
Arrays, plain objects and dates compare by structure, so editing a value back
to its original removes the dirty state.

## API

- `getChanges()` returns `{ rowId, columnId, field, kind, oldValue, newValue }`.
  Added rows give one entry with `kind: 'added'`, null `columnId` and `field`
  and the row as `newValue`.
- `isDirty()`, `isDirty(rowId)` and `isDirty(rowId, columnId)`.
- `revertCell`, `revertRow` and `revertAll` restore the originals in one row
  update each and fire `onCellValueChanged` with `source: 'revert'` for every
  restored cell. Reverting an added row removes it.
- `acceptChanges()` makes the current values the originals.
- `setOriginalValue(rowId, columnId, value)` lets a data source change an
  original. The cell stays dirty only if it still differs.
- `getCellState(rowId, columnId)` returns `className`, `description`
  (`modified` or `added`) and the indicator style. `setDirtyIndicator` switches
  between `corner`, `background` and `none`.
- `onDirtyStateChanged({ dirtyCells, dirtyRows, changes })` fires once per
  change of the set of dirty cells and rows.

## Behavior

State is derived from row ids, so it survives sorting, filtering and
virtualization. Removing a dirty row drops its changes. Rows whose id was not
present at capture time are dirty until accepted or reverted.

## Accessibility

Set `aria-description` from `getCellState().description` so the state is not
only visual. The corner and background styles also add a shape or bar, never
color alone.
