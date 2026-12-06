# Column zone: dynamic pivot columns (GRID-A18-F03)

`createPivotColumns(api, { pivot: { columns, valueFields, columnKeyComparator,
columnHeaderLabel, blankLabel }, columns, onPivotResultColumnsChange })`
derives result columns from the distinct values of the column-zone fields. It
only reads the grid. Column fields need `enablePivot` and value fields need
`enableValue` in `columns`; otherwise `GridConfigError` is thrown.

- The number of result columns is the number of distinct key combinations times
  the number of value fields. With no column fields there is one key (empty) per
  value field.
- `getPivotResultColumns()` lists columns left to right. Each has `id`,
  `keyPath`, `valueField`, `aggregate`, `valueLabel`, `header` and `ariaLabel`
  (such as `2023, Q2, Revenue (Sum)`).
- Ids are `pivot:<key>|<key>:<valueField>` with every part passed through
  `encodeURIComponent` and dots escaped, so dots, slashes, pipes and emoji give
  valid ids. The same keys always give the same id.
- `columnKeyComparator(a, b, level)` orders keys per level, outermost first.
  The default puts `(blank)` last, compares numbers numerically and others by
  code unit. `setColumnKeyComparator(fn | undefined)` changes it.
- Null, undefined and empty keys use `blankLabel` (default `(blank)`).
- `columnHeaderLabel({ keyPath, valueField, aggregate, valueLabel })` supplies
  the header text. The accessible name stays the key path plus value label.
- `getPivotHeaderGroups()` returns nested `groups` (outermost first) and the
  `leaf` row with `label`, `colSpan` (`aria-colspan`) and `colIndex`
  (`aria-colindex`, 1-based).
- `setPivotColumns(ids)` changes the zone. `getColumnValue(rows, columnId)`
  aggregates the given rows for one result column.
- `onPivotResultColumnsChange({ previous, columns, added, removed })` fires
  when the ordered id list changes: after `setRows`, `setPivotColumns`, a
  comparator change or `refresh()`. A key whose rows are all removed disappears
  on the next recompute.
