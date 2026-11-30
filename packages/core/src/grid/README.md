# WarGrid headless instance

`createGrid({ rows, columns })` creates a grid in Node 18+, in a Web Worker,
or in a browser. It has no DOM access, framework dependency, or shared instance
state. The caller supplies an array of rows and named column definitions.
The current row model returns all input rows in order.

| Method                        | Result                                                                     |
| ----------------------------- | -------------------------------------------------------------------------- |
| `getVisibleRows()`            | Read-only array snapshot of visible rows in encounter order                |
| `getRowCount()`               | Number of input rows                                                       |
| `getColumns()`                | Read-only column definitions                                               |
| `getCellValue(row, columnId)` | Computed getter value, field value, or `undefined` for an empty column     |
| `dispose()`                   | Releases retained rows and columns. Later calls throw `GridDisposedError`. |

Rows stay under caller ownership. Column IDs are unique, non-empty strings.
A column may specify a top-level `keyof TRow` field or a getter. Use the getter
for nested values or computed values. A getter takes precedence and any error
it throws propagates to the caller. An invalid configuration raises a
`GridConfigError` with the invalid path. With rows present, an unknown field
raises an error when `strict` is true and emits a warning otherwise.
