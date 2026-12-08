# Column zone: dynamic pivot columns (GRID-A18-F03)

`createPivotColumns(api, { pivot: { columns, valueFields, columnKeyComparator,
columnHeaderLabel, blankLabel }, columns, onPivotResultColumnsChange })`
derives result columns from the distinct values of the column zone fields. It
only reads the grid. Users never predefine these columns.

Fields in `pivot.columns` need `enablePivot` and value fields need
`enableValue` in `columns`; otherwise `GridConfigError` is thrown. The number
of result columns is the number of distinct key combinations multiplied by the
number of value fields.

## Column ids

A result column id is `pivot:<key>|<key>:<valueField>`. Each part is
escaped with `encodeURIComponent` and dots become `%2E`, so keys with dots,
slashes, pipes, colons or emoji give valid ids. The same keys always give the
same id, whatever the row order. Null, undefined and empty keys use
`blankLabel` (default `(blank)`).

## Ordering and headers

The default comparator sorts numerically when both keys are numbers, puts the
blank key last and otherwise compares by code unit. `columnKeyComparator(a, b,
level)` replaces it, and `setColumnKeyComparator(undefined)` restores it.

`getPivotHeaderGroups()` returns one list of cells per column field, outermost
first, plus the leaf row. Each cell has `label`, `colSpan` (for `aria-colspan`)
and `colIndex` (for `aria-colindex`). `columnHeaderLabel` customises the leaf
header text. Every result column also has an `ariaLabel` such as
`2023, Q2, Revenue (Sum)`.

## Changes

`getPivotResultColumns()` lists the columns. `setPivotColumns(ids)` changes the
zone. The set is recomputed when rows change, so a row with a new key adds a
column and removing the last row of a key removes it.
`onPivotResultColumnsChange({ previous, columns, added, removed })` fires only
when the set of ids changes. `getColumnValue(rows, columnId)` aggregates the
given rows for one result column.
