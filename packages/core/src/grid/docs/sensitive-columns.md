# Sensitive columns (GRID-A29-F17)

`createSensitiveColumns({ columns, onSensitiveReveal, revealTimeoutMs, statusElement, securityEvents })` masks columns marked `sensitive: true`, gates reveal, and filters them out of export, clipboard, persistence and print. It has no network calls, no timers by string and no `eval`.

## Rendering and reveal
`renderCell(cell, rowId, columnId, rawValue, rowLabel)` writes only the mask (an element with `role="img"` and the accessible name "hidden value", no inline style) and, unless `revealMode` is `'none'`, a focusable button with the label "Reveal national ID for row Ada". The raw value is kept in memory by the module and is not in any text, attribute, title, `aria-label`, `data-*` or hidden node until a reveal succeeds. The default mask is five bullets and does not reveal length. A `maskFormatter` controls exactly what leaks: showing the last four digits shows them to everyone who can see the grid.

`reveal(rowId, columnId)` calls `onSensitiveReveal({ columnId, rowId, mode, deny })`. Return `false` or call `deny()` to refuse; a throwing handler also refuses. The event never carries the value. With `securityEvents` the outcome is emitted as `sensitive-reveal` (reason `allowed` or `denied`). Modes: `'per-cell'` (default) reveals one cell, `'column'` reveals every row of the column and calls the handler once without `rowId`, `'none'` never reveals. An optional `statusElement` receives polite announcements that never contain the value.

Revealed values mask again after `revealTimeoutMs` (default 30000, `0` disables), on `remask()`, or when `onScrollOut(rowIds)` is called for rows that left the viewport. Column reveals are not tied to scroll-out; they end by timeout or `remask(undefined, columnId)`.

## Export, clipboard, print, persistence
Every helper defaults to `includeSensitive: false`. `exportColumns(columns, opts)` removes sensitive columns; `whenExcluded: 'mask'` keeps them with masked values. `exportGrid(grid, opts)` returns a facade for `createCsvExport` or the other exporters. `clipboardSerializeCell(opts)` is a `serializeCell` for `createClipboardCopy` that blanks sensitive cells. `maskRowForExport(row, opts)` serves print and JSON. `stripPersistedState(state, { groupedColumnIds })` removes filter values for sensitive columns (keeping the operator) and drops `expandedGroups` when grouping by a sensitive column, before `createGridPersistence().save`.

## Sorting, filtering, grouping
`sortRows` and `filterRows` work on raw values you provide, and display stays masked. `groupLabel(columnId, value)` masks group headers. Sorting and filtering on a masked column can still leak ordering or match results to anyone who can run them; restrict those operations if that matters.

## Limits
This is a display and egress control in the browser. The raw data is still in page memory and in the data your app loaded: do not send it to the client if the user must never see it.
