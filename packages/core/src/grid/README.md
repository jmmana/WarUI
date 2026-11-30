# WarGrid headless instance

`createGrid({ rows, columns })` creates a grid in Node 18+, in a Web Worker,
or in a browser. It has no DOM access, framework dependency, or shared instance
state. The caller supplies an array of rows and named column definitions.
With no query, the row model returns all input rows in order.

| Method                        | Result                                                                     |
| ----------------------------- | -------------------------------------------------------------------------- |
| `getVisibleRows()`            | Read-only array snapshot of visible rows in encounter order                |
| `getRowCount()`               | Number of filtered rows before pagination                                  |
| `getColumns()`                | Read-only column definitions                                               |
| `getCellValue(row, columnId)` | Computed getter value, field value, or `undefined` for an empty column     |
| `dispose()`                   | Releases retained rows and columns. Later calls throw `GridDisposedError`. |

Rows stay under caller ownership. Column IDs are unique, non-empty strings.
A column may specify a top-level `keyof TRow` field or a getter. Use the getter
for nested values or computed values. A getter takes precedence and any error
it throws propagates to the caller. An invalid configuration raises a
`GridConfigError` with the invalid path. With rows present, an unknown field
raises an error when `strict` is true and emits a warning otherwise.

## Snapshots and subscriptions

`getState()` returns the last committed state. Its version starts at zero and
increments once for each commit with a change. Columns, the sort query and
selected row IDs retain their references until their contents change.
Development builds freeze the grid-owned slice objects and arrays. Production
skips freezing. Caller-owned row objects and value getters stay under caller
ownership. Set `development` explicitly if your browser bundle does not expose
`NODE_ENV`.

Use `batch(fn)` for synchronous compound updates. Reads during a batch see the
last committed state. Errors roll back pending changes in the failed batch.
`select(fn)` reads a derived value synchronously. `subscribe(selector, listener,
options)` observes committed state in registration order. The default equality
is `Object.is`. With `fireImmediately`, the current value is passed as both
arguments before the call returns. Unsubscription is idempotent, and callback
and selector failures go to `onSubscriptionError` or the console.

## Row model and stable identity

The row model runs in this fixed order. Source reads input rows. Filter depends
on the source and predicate. Sort depends on the filtered stage and sort model.
Group depends on sorted rows and the group key. Flatten projects the resulting
group order. Paginate takes flattened rows, page index and page size. Visible
reads the page. A read through `getRowModel()` or `getStageRows(stage)` emits
`rowModel:recomputed` with the stages that ran, in pipeline order. Earlier
stages and unrelated changes keep their cached outputs. Predicates and
grouping keys should be pure. A reentrant mutation takes effect on the next
read.

`getRowId` supplies logical identity. Numeric and other primitive IDs are
coerced to strings. With no getter, zero-based source positions act as IDs
and development mode issues one warning. `getRowById` uses a map and
`getRowIndex` returns its current source position or `-1`. A duplicate ID
rejects an entire source replacement. Selection and focus stay associated
with IDs that survive the replacement.

## Events

`on` and `once` register typed listeners with optional priority and abort
signal. Events run after the state commit, in operation order. Listeners run
by descending priority, then registration order. Unsubscribing before a
listener's turn suppresses it. Newly registered listeners wait for the next
delivery. Callback errors go to `onEventError` or the console. `off` removes
all registrations of the specified listener for that event.
