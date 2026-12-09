## Status bar aggregates (GRID-A12-F06)

`createStatusBar(api, { selection, statusBar, onAggregatesChange, onAnnounce })`
shows Sum, Average, Min, Max and Count for the selected cells. `selection` is
any object with `getSelectedRanges()`, such as a multi-range selection. Call
`refresh()` after the selection changes; data changes are tracked through the
grid state.

`statusBar` takes `enabled` (default true), `aggregates` (default all five),
`position` (`top` or `bottom`, a hint for placement, default `bottom`), `dedupe`
(default true) and `debounceMs` (default 300).

Rules:

- Values are raw cell values, never the formatted display text.
- Count includes every non-empty cell. `null`, `undefined`, `''` and
  whitespace-only strings are blank. NaN and Infinity count as non-empty.
- Sum, Average, Min and Max use finite numbers only. Numeric strings are text.
  With no numeric cell only Count is shown. `-0` is reported as `0`.
- Sums are compensated, with a scaled fallback so huge values do not overflow.
  Mixed currencies are summed as plain numbers; keep one currency per selection.
- With `dedupe` a cell covered by several ranges is counted once.
- Fewer than 2 selected cells hide the aggregates.

`getSelectionAggregates()` returns `{ cells, count, numericCount, sum, avg, min,
max, visible }` computed now. `onAggregatesChange` is the
`selection:aggregatesChange` notification and fires once per change.
`getDisplay()` lists the labelled values. `render(container)` builds a
`role=status` bar with visible text labels plus a hidden polite live region that
is updated after the debounce (`getAnnouncement()` gives the same text).
Setters: `setEnabled`, `setAggregates`, `setPosition`, `setDedupe`.
