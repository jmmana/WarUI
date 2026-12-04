> New features document themselves in `grid/docs/<feature>.md`; do not add to this file.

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

## Row identity with getRowId

`api.getRowNode(id)` returns the `RowNode` (`id`, `index`, `data`) for an id in
constant time, or `undefined`. `rowNode.id` equals `String(getRowId(row))`, so
numeric ids are coerced. Without `getRowId`, ids are sequential positions and
stay valid only for the bound array. A fresh array gets new ids, so selection
of replaced rows is not carried over.

By default a duplicate id rejects the data with `DuplicateRowIdError`. Set
`onDuplicateRowId(info)` to keep the data instead: the first occurrence wins,
later rows with the same id are ignored, and the callback receives
`{ id, index, firstIndex }`. Development mode also warns. In development mode
a `getRowId` that returns `undefined` or `null` throws `InvalidRowIdError`.
Focus and selection stay keyed by id across refetches and reordering.

## Events

`on` and `once` register typed listeners with optional priority and abort
signal. Events run after the state commit, in operation order. Listeners run
by descending priority, then registration order. Unsubscribing before a
listener's turn suppresses it. Newly registered listeners wait for the next
delivery. Callback errors go to `onEventError` or the console. `off` removes
all registrations of the specified listener for that event.

## Lifecycle and disposal

The lifecycle begins at `created`. `attach` moves it to `attached` and calls
the renderer’s render and measure steps in order. Both steps receive the
attachment’s abort signal. Completion moves the instance to `ready`.
A hidden container can report zero height. `detach` moves an attached or
ready instance to `detached`, preserving state for a subsequent attachment.
Calling `attach` while already attached or ready, or `detach` without an
attachment, throws a `GridLifecycleError`.

Reads and state changes are available from creation through detachment.
`whenReady` called before a successful measurement waits for readiness.
Detachment interrupts an incomplete attachment and rejects its pending
readiness. A ready instance resolves immediately. Disposal rejects readiness
with `GridDisposedError`.

`onDispose` tracks a synchronous resource cleanup and returns a function to
unregister it. Register browser observers, listeners, timers and plugin
resources when creating them. `dispose` is idempotent. It aborts attachment
work, runs the remaining cleanups in reverse registration order, and delivers
both disposal lifecycle events even when a cleanup fails. Failures surface
together as an `AggregateError`. The attachment can use `restoreFocus` to move
focus to its previous sibling, host, body or an app-specified target before
removing rendered content. `getLifecyclePhase`, `isDisposed` and repeated
`dispose` remain available after disposal.

## Public API and capabilities

The package root exports the typed `GridApi` facade and its public types.
Methods are closure-bound. `version` identifies the installed package.
Use `getCapabilities` or `hasCapability` before presenting optional operations.
Providers can register after readiness. Multiple providers of one capability
are tracked separately, and the most recent history provider supplies
`undo`. Missing operations report `CapabilityMissingError` with an install hint.

Public signatures follow semantic versioning. Keep implementation exports
marked `@internal` so declaration emit strips them. The Vitest suite emits
declarations and diffs the WarGrid API snapshot in CI. Review declaration
changes when updating the snapshot.

## Renderer adapters

`attachRenderer` connects an adapter to the shared row model. The first
renderer can own readiness, which completes after its render and measure
callbacks. Additional renderers receive the same committed snapshots as
existing ones. `detachRenderer` aborts that renderer’s connection and calls
its detach callback. The shared state remains available for a new renderer.

`RenderFrame` is a detached JSON-serializable projection of visible rows,
columns, focus and scroll. Cell values are primitives, with objects represented
as JSON strings. The adapter receives an AbortSignal and a dispatch function.
Sort, filter, selection, focus and scroll intents update the core. A slow
renderer receives the latest pending frame after its in-progress one. A
renderer failure is reported through `onRendererError` without skipping
another renderer’s frame.

Each adapter declares a grid or treegrid role model. DOM renderers own their
accessible names, row and cell roles, keyboard navigation, focus management
and live announcements. The dual-renderer example includes a keyboard-
navigable DOM adapter and a textual view of the same data.

## Safe by default (GRID-A29-F01)

`valueFormatter(value, row)` produces literal text for the render frame.
DOM adapters can use `renderGridCellText(cell, value)` to write with
`textContent` and isolate bidirectional text at the cell boundary. The
writer preserves HTML-like text and existing entity strings as entered.
Nullish values appear blank. Objects use JSON conversion without invoking
their `toString`; a cyclic or otherwise unserializable object appears blank.

## Shared configuration contract

`GridConfig` is one framework-neutral object accepted by every adapter:
`schemaVersion`, `columns`, `rowData`, `getRowId` and `defaultColDef`.
`configSchemaVersion` exposes the current version, and `createGridFromConfig`
checks it at mount. The config is JSON-serializable except for the
function-valued keys listed in `gridConfigFunctionKeys` (`getRowId`,
`columns[].valueGetter`, `columns[].comparator`).

`validateConfig(config)` takes untrusted input and returns `valid`, `errors`,
`warnings` and `functionKeys`. Each issue has a stable `code`, a `path` and a
message, independent of the calling adapter. Codes include
`config.not-object`, `config.schema-version`, `config.columns`,
`config.rowData`, `column.id`, `column.duplicate`, `column.field` and
`column.width`. Unknown keys produce `*.unknown-key` warnings, never errors.
Blazor receives the config through System.Text.Json with camelCase names.

## No telemetry (GRID-A29-F20)

WarGrid core has no analytics, license checks, update calls, remote fonts,
or CDN assets. Local grids can operate offline with their dependencies and
theme files installed locally. Network calls may be made by application
code such as a configured remote data adapter or a linked image. Those
destinations and their privacy policy are owned by the application.
The network audit example exercises local operations with network APIs
blocked and reports observed request attempts.

## Deterministic batching and local replay

Updates default to a microtask commit. Select `batching: 'sync'` for immediate
commits. Explicit synchronous `batch(fn)` calls can nest. Reads stay on the
previous committed snapshot while a batch is active. Failed callbacks roll
back their operations, and async callbacks are rejected. `flush()` publishes
pending changes synchronously outside an active explicit batch. The commit
order is snapshot subscribers, operation events in call order, then
`batch:committed`. Use that last event for one live announcement per commit.

Command logging is disabled by default. When enabled, grid changes are
recorded in a bounded, versioned list of batches. Use declarative filter
and grouping options and JSON row data for a replayable session. Replay runs
the batches in recorded order against an instance with matching initial rows,
columns and capabilities. The size limit evicts whole batches, so replay of a
trimmed log requires the corresponding baseline. Use the redact hook to
replace or drop a command before it is stored. Row-replacement commands can
contain application data. Logs and exports stay local. The logging code makes
no network requests.

#### Opt-in HTML (GRID-A29-F03)

Set a column's `renderMode` to `html` and pass its frame value to a
`createGridHtmlRenderer` instance configured with a sanitizer. Without a
sanitizer, or if it throws, the renderer writes literal text and reports
one warning per instance. The built-in sanitizer reconstructs a restricted
HTML fragment in the cell document. It removes active elements, other
namespaces, event attributes and non-web link protocols. Configuration can
restrict its allowlist. Custom sanitizers must return a safe DOM fragment
and report the node and attribute removal counts.

#### Trusted Types (GRID-A29-F06)

The HTML renderer uses a named `war-grid` Trusted Types policy when the
document supports Trusted Types. Add this name to the CSP `trusted-types`
directive, or specify `trustedTypesPolicyName` or a supplied
`trustedTypesPolicy`. A supplied policy takes precedence and receives
only serialized sanitized fragments. Named policies are reused within
their browser realm. Pass null to disable the policy. When policy creation
is blocked or safe parsing is unavailable under enforcement, the renderer
writes literal text and warns once. Text mode needs no policy.

### Literal text outside cells (GRID-A29-F02)

Use `renderGridCellText` for column headers, group labels, menu entries,
and filter labels. Use `attachGridTooltip` on headers or cells to expose
plain-text descriptions on hover and keyboard focus. The returned cleanup
function removes the tooltip and its relationship. Use
`renderGridOverlayText` with overlay strings to expose a polite status.
All helpers write through the same text-only DOM path.

#### Declarative templates (GRID-A29-F04)

`createGridCellTemplate(descriptor)` validates a static element hierarchy
before compiling it into DOM operations. Bind a row field with
`{ field: 'status' }` or supply a literal value. Text and allowed attributes
are assigned through DOM APIs. The separate `styles` map accepts a small
set of CSS properties. Event attributes, raw styles, unvalidated URL
attributes and string templates are configuration errors. A framework
component can provide equivalent output via its ordinary text and
attribute bindings.

#### Validated links (GRID-A29-F07)

`renderGridLink` and descriptor `href`/`src` bindings use
`inspectGridUrl` to check the parsed URL before writing an attribute.
Allowed protocols default to HTTP, HTTPS, mail and telephone. Image
sources use HTTP or HTTPS. Relative URLs are opt-in and must resolve
to the current origin. Credentials and control characters are rejected.
Host rules compare canonical hostnames. An explicit `*.example.org`
accepts subdomains and excludes the apex. Invalid destinations are
reported through `onUrlBlocked`, and link cells show a text indicator.

#### External link privacy (GRID-A29-F08)

External links add `noopener noreferrer`, and every `_blank` destination
keeps `noopener` even when custom `rel` tokens are provided. Enable
`showHost` to display the canonical hostname, including punycode for
internationalized hosts. `confirmExternal` opens a native modal with
cancel, Escape, and focus restoration. Middle and modifier clicks retain
new-tab behavior through the modal. `onExternalLinkActivate` can cancel
navigation by returning false or preventing the original event.

## Basic CSV export (GRID-A20-F01)

Call `grid.exportData({ format: 'csv', fileName: 'orders' })` to download
`orders.csv` in the browser. The method also returns the file name and CSV
text, including in Node or Web Workers. The default filename is `export.csv`.

CSV uses the current grid column order and visible row order, including sorting,
filters and the current page. Columns with `exportable: false` are omitted.
Headers use `exportHeader`, then the displayed `header`, then the column ID.
Set `includeHeader: false` to skip the header row.

### CSV export scope

Set `scope` on `exportData` and call `getExportRowCount(scope)` to preview
the number of data rows. `visible` is the default and covers the current
page after grouping and flattening. `filtered` covers matching rows across
pages and `all` covers every row in the local source. `selected` includes
selected rows hidden by filters and follows the current sort. An empty
selection emits `export:warning` with code `empty-selection` and exports
only the header when headers are enabled.

### Spreadsheet formula protection

CSV protects string values that begin with `= + - @`, a tab, or a carriage
return. It checks after leading whitespace and after export value conversion.
Actual numbers, including negative numbers, retain their value. Text such as
`'-5'` is treated as a string and protected.

The default `prefixQuote` strategy adds an apostrophe. `strip` removes the
trigger prefix, and `prefixSpace` adds a space for spreadsheet environments
that preserve it. `formulaTriggerChars` replaces the default trigger set.
Disabling `sanitizeFormulas` allows the spreadsheet to interpret input as
formulas and emits one console warning per grid.

### CSV dialect (GRID-A20-F03)

Pass `csv: { delimiter, quoteChar, quoteMode, lineEnding, includeBom,
decimalSeparator }` to customize regional exports. Defaults are comma,
double quote, minimal quoting, CRLF separators, no BOM, and a decimal
point. A supplied line ending also terminates the final record. Setting
`download: false` returns the same CSV text without triggering a download.

The delimiter and quote character must be distinct single characters.
Minimal quoting protects delimiters, embedded quotes and line breaks.
`all` quotes every field and `nonNumeric` quotes every nonnumeric field.
Every embedded quote doubles inside a quoted field. Numeric values use
the configured decimal separator before quoting. For a locale that uses
decimal commas, use a semicolon delimiter and enable the BOM when the
spreadsheet expects it.

### Raw and formatted CSV values

CSV uses raw values by default. Set `valueMode: 'formatted'` to apply each
column's optional `exportFormatter(value)`. Markup tags in formatter output
are removed before CSV quoting. `exportValueGetter({ row, column, value,
format })` overrides either mode. CSV serializes dates as ISO strings and
objects as JSON. If conversion throws, the cell is empty and the grid emits
`exportError` with the column ID and error.

### Selecting export columns (GRID-A20-F04)

Pass `columns: ['id', 'amount']` to select and order columns explicitly.
The explicit list can include hidden fields, rejects unknown or empty lists
and reports duplicates through `export:duplicate-columns`. Without a list,
export uses the grid's column order, with optional `exportOrder` positions.
`includeHiddenColumns` then appends hidden fields in definition order.
Utility columns marked `selection`, `drag-handle` or `actions`, and
columns with `exportable: false`, are excluded in either mode.

### JSON export (GRID-A20-F07)

Use `format: 'json'` to serialize visible rows as objects or arrays.
Number, boolean, string and null values retain their JSON types. Finite
dates use ISO strings by default or milliseconds with `dateFormat: 'epoch'`.
Nonfinite numbers become null and emit `export:non-finite`. Circular
references become `[Circular]`. BigInts become strings.

`keyField: 'header'` uses headers with numbered suffixes for collisions.
`nested: true` expands dot-delimited field keys in object output.
`includeSchema: true` wraps rows in `{ schema, rows }` and lists each
column ID, header, emitted key, and inferred type in output order.

### Native XLSX export (GRID-A20-F08)

Call `exportData({ format: 'xlsx', xlsx: { sheetName, dateSystem } })` to
create a dependency-free workbook and download it in the browser. The
returned binary can also be saved by a headless caller. Columns infer
native number, boolean, and date cells from source values. Use
`column.exportType` to request a specific cell type.

The 1900 date system is the default. Dates before the selected epoch
become ISO strings. Text exceeding the spreadsheet cell limit is
truncated and invalid sheet names are sanitized. Subscribe to
`export:xlsx-warning` for these conversions. Workbooks above the XLSX
row or column limits are rejected. Formula protection applies to
strings, while `allowFormula: true` explicitly permits formula cells
in that column.

#### Spreadsheet guard modes (GRID-A29-F10)

CSV uses an apostrophe prefix by default. XLSX uses native text cells
for guarded strings and native number cells for numeric values. Choose
`formulaGuard: 'prefix' | 'typed-text' | 'off'` explicitly. Typed-text
mode uses an apostrophe for CSV because CSV has no cell-type metadata.
Compatibility-equivalent trigger characters are detected after leading
whitespace. `onExportCellGuarded` reports the row, column ID, original
string and format. `allowFormulaColumns` permits explicitly trusted XLSX
columns to emit formula cells. The off mode warns once per grid.

## Data source boundary

`api.setDataSource(source)` supplies rows through a `DataSource`. The core
sends a `DataRequest` (request ID, `AbortSignal`, start row, optional page size,
sort and text filter) and never sees the transport. `ClientDataSource` holds an
array and answers synchronously. `AsyncDataSource` wraps a function that returns
a promise of `{ rows, totalCount? }`.

Each request is aborted when a newer request, a source swap or disposal
supersedes it. A response from a superseded request is discarded even if the
source ignores the signal. Events `data:loading`, `data:loaded` and `data:error`
report progress. A synchronous throw or a rejection becomes `data:error`, and
`getDataState()` exposes `loading`, `error`, `hasMore` and `totalCount`.
`refreshData()` fetches the first page again, and `loadMoreData()` appends the
next page. More pages exist when `totalCount` is above the loaded count, or,
with an unknown total, when the last page was full.

Swap rules: columns, widths, sort and pipeline are kept. Selection, focus and
scroll reset immediately. The previous rows stay until the new source responds.
`applyTransaction({ add, update, remove })` works on a client source (remove,
then update, then add). Update and remove need `getRowId`. A duplicate ID
rejects the whole transaction. Renderers should set `aria-busy` while
`loading` is true and announce state changes in a polite live region.

## Remote data source

Set `rowModel: 'remote'` and `remoteSource: { fetchWindow }` to let the grid
ask a backend for rows by index range instead of holding the dataset. Pass
`rows: []`. `fetchWindow({ startIndex, endIndex, requestId, signal })` receives
integer indices, inclusive start and exclusive end with `endIndex > startIndex`,
and returns `{ rows, totalCount? }` synchronously or as a promise. Rows land at
`startIndex + position`.

`requestWindow(start, end)` fetches only the contiguous runs that are neither
cached nor already in flight. `computeWindow(first, last, buffer, total?)`
builds a window from the visible range plus a buffer. Read rows with
`getRemoteRow(index)`, the total with `getRemoteRowCount()` and the pending
state with `isRemoteLoading()`. `resetRemote()` clears the cache, aborts the
request signals and ignores late responses.

A result shorter than requested without `totalCount` marks the end of data.
Extra rows are ignored with a development warning. A rejection or synchronous
throw never escapes: it emits `remoteWindowFailed` with `{ requestId,
startIndex, endIndex, error }`. Success emits `remoteWindowLoaded` with
`{ requestId, startIndex, endIndex, rowCount, totalCount? }`. Renderers should
set `aria-busy` while the first window loads and announce an empty dataset
(`totalCount` 0) through a polite live region.

## Server-driven total count

`WindowResult.countKind` is `'exact'` (default), `'estimate'` or `'unknown'`.
Read the result with `getTotalCount()` (a number or `undefined`) and
`getCountKind()`. An exact count is authoritative. An estimate is provisional:
windows may be requested beyond it, rows arriving past it raise it, and a short
result fixes the real end as exact. `'unknown'` ignores `totalCount` until a
short result reveals the end. When responses disagree, the response with the
largest `requestId` supplies the count; a short result always marks the end.
A change emits `totalCountChanged` with `{ previous, next, kind }`. When the
count shrinks, cached rows at or beyond it are dropped and renderers should
clamp the viewport to the new last row.

`virtualHeight(count, rowHeight, maxHeight, strategy)` returns the scroll height
and scale. With `'scale'` (the `maxVirtualHeightStrategy` default) heights above
`maxHeight` are compressed so the last row stays reachable. With `'clamp'` the
height is cut. `rowIndexAtScroll(...)` maps a physical offset to the first row,
and `getVirtualHeight(rowHeight, maxHeight?)` applies the configured strategy.
`ariaRowCount(total, kind, headerRows?)` returns total plus header rows for exact
counts and `-1` otherwise. Announce count changes politely, at most once every
two seconds, and word estimates as "about 1.2 million rows".

## Query descriptor

`api.getQuery()` returns a plain `QueryDescriptor`: `version` (currently 1),
`sort` (ordered `{ columnId, direction }` clauses), optional `filter`
(`{ columnId, text }`), optional `groupBy` (a column ID) and optional `page`
(`{ index, size }`). It survives `JSON.stringify` and `JSON.parse` unchanged,
so it can be stored, compared or sent to a server.

`api.setQuery(query)` validates the descriptor and applies it in one commit.
It throws `GridConfigError` with a path for a version mismatch, an unknown
column ID (including a filter on a removed column), a duplicate sort column or
an invalid page. Nothing changes on failure. Function filters and groupers set
through `setPipeline` are not representable and are replaced. `query:changed`
fires once after a change.

`api.patchQuery(patch)` merges shallowly. A present key (`sort`, `filter`,
`groupBy`, `page`) replaces that whole section. `null` clears a section, and
`sort: null` resets sorting. Absent keys keep their value. A `version` in the
patch must match.

`new QueryEngine(getValue).evaluate(rows, query)` returns `{ rows, total }`
with the same row order as the grid pipeline, so a server can evaluate a
forwarded descriptor and match client evaluation. Comparison uses code units,
not the locale. Renderers should map the first sort clause to `aria-sort` and
announce the result count after `query:changed`.

To persist a query in the URL, store `encodeURIComponent(JSON.stringify(query))`
in a `q` parameter and pass the parsed value to `setQuery`. Catch
`GridConfigError` for links that are stale or hand-edited.

## Loading placeholder rows

In a remote grid, `getRemoteRowNode(index)` returns `{ index, loadState, data? }`
with `loadState` `'loading'`, `'loaded'` or `'error'`. A block whose request
failed reports `'error'` until it is requested again. `getPlaceholder(index)`
returns `undefined` for a loaded row, otherwise a description with `className`
(`war-row--loading` or `war-row--error`), `style`, `text`, `label`,
`selectable: false` and `editable: false`.

`placeholderStyle` is `'skeleton'` (default, no text), `'text'` ("Loading…") or
`'none'`. `placeholderRenderer({ index, loadState })` returns custom text and
falls back to the default if it throws. Renderers should give a placeholder
exactly one row height (the estimated height in variable-height mode), set
`aria-busy="true"` on the row, expose the `label` to assistive technology, keep
focus on the same row index after it loads, and disable shimmer animation under
`prefers-reduced-motion`. Replacing a placeholder never changes the scroll
position because rows are keyed by index.

## Plugin engine

`definePlugin({ id, version, dependsOn, provides, keybindings, setup,
teardown })` validates and freezes a plugin. Pass plugins in
`GridOptions.plugins` or call `api.registerPlugin(plugin)` later. The engine
orders a batch topologically and starts `setup` in that order. A dependency
cycle throws `PluginCycleError` with the path (`a -> b -> a`). A missing
dependency throws `PluginDependencyError`. A second registration of an ID, with
the same or another version, and two plugins that declare the same shortcut
throw `PluginConflictError`. Plugins that add UI declare `keybindings` in the
manifest so conflicts are found at registration.

`registerPlugin` and `unregisterPlugin` return promises, so hooks can be async.
A failing setup rolls the registration back. `unregisterPlugin(id)` is rejected
while another plugin depends on it. Otherwise it runs `teardown`, then releases
everything the plugin registered through its context. `getPlugins()` lists the
resolved order. Events `plugin:registered` and `plugin:unregistered` report
changes. Plugins in `GridOptions.plugins` start without waiting for earlier
async setups. Disposal runs the teardown hooks in reverse order, and the
context can no longer reach the grid at that point.

`PluginContext` exposes `pluginId`, `signal`, `getState`, `hasCapability`, `on`,
`subscribe`, `provideCapability` and `onCleanup`. Listeners, subscriptions and
capability providers created through it are removed on unregistration. Plugins
are plain modules, so unused ones stay out of a bundle that never imports them.

## Binding a local array

`createLocalGrid({ rowData, columnDefs, onGridReady })` binds a plain array of
row objects. Each column maps a top-level key through `field`, with an optional
`headerName` and `colId`. The field may contain spaces or unicode. One row is
produced per element, in array order. `null` or `undefined` `rowData` is an
empty array. A null element is skipped and development mode warns. A missing
key yields an empty cell. `getCellText` returns `String(value)` for primitives
and JSON for objects. `getDisplayedRowCount()` equals the row count when no
filter is active, and `setRowData` rebinds a new array.

## Query AST

`api.getQueryAst()` returns a deep-frozen `WarQueryAst`: `{ v: 1, sort, filter,
group?, page }`, where `page` is `{ mode: 'offset', offset, limit }`. The top-level
numeric `v` equals `astVersion`. With no paging configured the page node reads
offset 0 and limit 25. Each call returns a fresh copy, so mutating it cannot
affect the grid.

`api.setQueryAst(ast)` validates the tree and applies it in one commit, using
the rules of `setQuery`. It throws `GridConfigError` for a wrong `v`, an unknown
column, or an offset that is not a multiple of the limit, and then changes
nothing. Applying a page node turns on paging with that limit.

The `queryChange` event carries `{ ast }` and fires once for each commit that
changes the sort, filter, group or page, whether the change came from a UI
intent, `setSort`, `setPipeline` or `setQueryAst`. Renderers should announce
"Query updated" in a polite live region, at most once per second.

## Focus ownership and restoration

The core tracks one logical `FocusPosition` (`{ rowId, columnId }`),
independent of DOM nodes. `api.getFocusedCell()` reads it and
`api.setFocusedCell(position)` sets it (`undefined` clears it). An unknown row
or column throws `GridConfigError`. `focus:changed` fires once per change with
`{ previous, next }`. Sorting, filtering, paging, virtualisation and a
`setRows` refresh keep the position because it is keyed by ID.

When a refresh removes the focused row, focus is cleared by default. With
`focusRestoreOnRefresh: true` it moves to the next surviving row in source
order (same column), or to the previous one at the end, and clears only when
no rows remain. `api.focusGrid()` ensures a position exists (first visible row,
first column) and returns it.

Focus-stealing policy: these methods only change the logical position and never
call `element.focus()`. A renderer moves DOM focus only when it already holds
focus inside the grid or the user asks for it. Renderers map the position to a
single roving `tabindex="0"` cell, fall back to the first rendered cell when the
focused row is outside the virtual window, set `aria-rowindex` and
`aria-colindex` from the logical position, and must not scroll when only
re-creating the focused element.

## DOM ownership contract

`mountGridDom(api, { container, label | labelledBy, classPrefix, role })`
attaches a DOM renderer and resolves to a `GridDom` handle.

- **Host attribute list.** The grid sets exactly one attribute on the
  container, `data-wargrid-owned="host"`, and removes it on disposal. It sets
  no class or style on the container, on any ancestor or on `document.body`.
- **Owned regions.** The grid creates the root element (`role="grid"` or
  `treegrid`, named by `label` or `aria-labelledby`) and fills it with header,
  row and cell nodes. All of them carry `data-wargrid-owned`. The handle's
  `getRootElement()` returns the root. A node in the root without that attribute
  is foreign: it is removed on the next render, with a development warning.
- **Slots.** The grid creates three consumer-owned containers next to the
  root, `toolbar`, `empty` and `footer` (`data-wargrid-slot`). Fill them with
  `setSlot(name, node)`. Slot nodes sit outside the grid role, keep their
  identity across renders, and are never touched by the grid. The `empty` slot
  is shown only when no rows are visible.
- **CSS.** Every class starts with `classPrefix` (default `war-grid`).
  `scopedGridCss(prefix)` returns prefixed CSS. Nothing is injected globally.
- The renderer uses only the container's `ownerDocument`, so Shadow DOM and
  iframe containers work. If the consumer removes the root, the next render
  reinserts it. `dispose()` or disposing the grid removes the grid's nodes.

## Custom element

`defineWarGrid({ tagName?, registry? })` registers `<war-grid>` and returns the
tag. A second call does nothing and never throws. It needs no registry in Node.

| Attribute        | Property                   | Notes                                               |
| ---------------- | -------------------------- | --------------------------------------------------- |
| `row-height`     | `rowHeight`                | Positive pixels, exposed as `--war-grid-row-height` |
| `theme`          | `theme`                    | Sets `data-theme` on the grid wrapper               |
| `selection-mode` | `selectionMode`            | `none`, `single`, `multiple`. Empty means `single`  |
| none             | `config`, `rowData`, `api` | Complex data. `api` is the headless grid            |

Setting a property reflects it to the attribute, so the property wins. Values
set before the element upgrades are captured on connect and win over attributes.
The grid renders in an open shadow root with `delegatesFocus`. `disconnectedCallback`
destroys the mounted grid and keeps the property state; reconnecting or adoption
into another document mounts it again. Without `config.columns`, columns come from the
keys of the first row.

Events bubble and are composed: `war-cell-click` with `{ rowIndex, columnId, value }`,
`war-selection-change` with `{ rowIndices }` and `war-error` with `{ message }`.

## Nested field paths

`ColumnDef.field` accepts a dot path such as `address.city` or
`account.limits.credit`. The first segment must be a key of the row. `a.b.c`
resolves to `data.a.b.c`. A null, undefined or primitive intermediate resolves
to `undefined` (an empty cell) and never throws. Numeric segments index arrays,
so `items.0.name` reads the first item. Getter properties of class instances
are read normally. Resolution only reads and never mutates the row.

Set `suppressFieldDotNotation: true` to treat the whole string as one key, so a
key literally named `address.city` is read. Empty segments and the segments
`__proto__`, `constructor` and `prototype` are rejected with a
`GridConfigError` at creation, in both modes. `getCellValue` returns the
resolved value, and `resolveFieldPath(source, field, suppress)` is exported for
direct use. Header text should be a human-readable label, not the raw path.

## Vanilla mount and destroy

`mountGrid(container, config)` renders a basic `role="grid"` (with
`aria-rowcount` and `aria-colcount`) into a container and returns a
`MountedGrid` synchronously. `config` is a `GridConfig`. Methods: `getGrid()`,
`getRoot()`, `updateConfig(patch)`, `destroy()` and `isDestroyed()`.
`getActiveGridCount()` reports live mounts.

`destroy()` removes the DOM node, the window `resize` listener and the headless
grid, even when the container is hidden or already detached. A second call does
nothing. Every other method then throws `GridDestroyedError` with code
`GRID_DESTROYED`. A container hosts one grid; a second mount throws
`GridContainerInUseError` (`GRID_CONTAINER_IN_USE`). A failing `updateConfig`
keeps the previous grid. Destroy never moves focus, so the control that
triggered it stays focused.

## Infinite scroll blocks

Set `blockSize` on a remote grid to request fixed-size blocks. Every request
range is aligned to multiples of `blockSize`, so `requestWindow(5, 25)` with a
block size of 10 fetches `[0, 10)`, `[10, 20)` and `[20, 30)`. While the total
is unknown, `getScrollableRowCount()` returns the loaded rows plus
`infiniteGrowthRows` (default `blockSize`), which is the growth zone a renderer
should size its scroll area to.

The end is found when a block is shorter than requested (including an empty
block after an exact multiple) or when the result sets `isLastBlock: true`. The
count then becomes exact, the growth zone disappears and `endOfDataReached`
fires with `{ totalCount }` once per dataset version. `resetRemote()` starts a
new version.

If a result carries `nextCursor`, the grid switches to cursor mode. Blocks are
then requested strictly in order and each request has `cursor` equal to the
previous block's `nextCursor`. A far jump loads every intermediate block. Before
the first block returns, a request beyond block 0 loads block 0 first to learn
the mode. A failed block is reported through `remoteWindowFailed`, and the next
request restarts from the last valid cursor. Cursor mode cannot random-access.
Change `blockSize` by creating a new grid or calling `resetRemote()`.

Renderers should expose `aria-rowcount` as `-1` until the end is known and then
the real count, and announce "All rows loaded" politely.

## Row virtualization with fixed row height

`createRowVirtualizer({ rowCount, rowHeight, rowVirtualization, overscanRows,
viewportHeight, scrollTop, onRenderedRangeChange })` computes which rows a
renderer should create. Defaults: `rowHeight` 32, `rowVirtualization` true,
`overscanRows` 3.

The rendered range is half-open. With a clamped `scrollTop`, the first visible
row is `floor(scrollTop / rowHeight)` and the last exclusive row is
`ceil((scrollTop + viewportHeight) / rowHeight)`. Overscan is added on both
sides and the result is clamped to `[0, rowCount]`. At most
`ceil(viewportHeight / rowHeight) + 2 * overscanRows + 1` rows are rendered.
Row offsets are `index * rowHeight` and the spacer height is
`getTotalHeight()`, `rowCount * rowHeight`. Browsers cap scroll height, which
is a separate concern.

`getRenderedRowRange()` returns the current range. `onRenderedRangeChange`
fires only when the range changes. `setScrollTop`, `setViewportHeight`,
`setRowHeight`, `setRowCount` and `setRowVirtualization` update the layout at
runtime. With zero rows or a zero-height (hidden) viewport the range is empty
and nothing throws. With virtualization off every row is rendered.
`computeRenderedRowRange(input)` is the pure function behind it.

For accessibility set `role="grid"` and `aria-rowcount` (see `ariaRowCount`) on
the root, and `role="row"` with a 1-based logical `aria-rowindex` on each
rendered row so assistive technology reports the true position.

## Stable row identity for remote rows

In a remote grid, `getRowId(row, index)` supplies the identity of loaded rows.
Selection is already stored as row IDs, so it survives eviction, refetches and
server reordering: an ID is simply unloaded for a while. Why IDs matter: without
them the grid uses `String(index)` as the ID, so after the server reorders data
the same selected index points at a different row. Ids are coerced to strings,
so `1` and `'1'` collide.

`api.getRowNodeById(id)` returns `{ id, index, data }` for a loaded row and
`undefined` otherwise. When two loaded rows share an ID, a development warning
(`duplicateRowId`) is issued and the first occurrence keeps the ID. If
`getRowId` throws or returns `undefined` or `null`, a development warning
(`invalidRowId`) is issued and the row falls back to its index as ID. An ID that
changes for the same logical row is a new row.

`api.setRemoteFocus(index, columnId)` remembers a focus position together with
the ID of the row if loaded. After a reload, `api.resolveRemoteFocus()` returns
`{ index, columnId, id, by }`: the new index of the same ID (`by: 'id'`) when
that row is loaded, otherwise the same index (`by: 'index'`). Restoring focus
should not announce anything, and reloaded rows should expose `aria-selected`
from the ID-keyed selection.

## Block cache with eviction

With `blockSize` set, `maxCachedBlocks` bounds the loaded blocks that are not
protected. Past the limit the grid evicts one block at a time and emits
`blockEvicted` with `{ index, startIndex, endIndex, policy }`. `evictionPolicy`
is `'lru'` (default, least recently requested or read) or `'distance'` (farthest
from the last requested window). Omit `maxCachedBlocks` for an unbounded cache.

Blocks that intersect the last `requestWindow` range are never evicted, and
`protectBlock({ index, startIndex, endIndex })` returns true to keep a block, for
example one holding the focused, edited or optimistic rows. If protected blocks
alone exceed the limit, the limit is exceeded temporarily. A viewport wider than
the limit logs a development warning. In-flight blocks are not evicted. Cursor
mode keeps every block, because blocks must load in order.

An evicted block reports `loading` placeholders and a new request fetches it
again on demand. `api.getCacheState()` returns `{ blockSize, maxCachedBlocks,
evictionPolicy, blocks }`, where each block has `index`, `startIndex`,
`endIndex`, `state` (`loaded` or `loading`), `lastAccess` (a logical counter)
and `protected`. Choose a limit of the visible blocks plus the prefetch buffer
plus a few for back-scrolling. Focus is tracked by row ID, so eviction never
moves it.

## Sort nodes with multi-key and null ordering

A sort is an ordered list of nodes `{ columnId, direction, nulls }`. Earlier
nodes have higher priority. `nulls` (`'first'` or `'last'`) places null and
undefined values independently of the direction. In `getQueryAst().sort` and
the `sortChange` payload `nulls` is always present, never omitted.

`setSort`, `setQuery` and `setQueryAst` accept a node without `nulls`. It then
takes `defaultNullsOrder`: `'first'` or `'last'` applies to every node, and
`'backend-default'` (the default) puts nulls last for ascending and first for
descending keys. Because the AST always resolves the value, a server that
receives it orders rows the same way on any database engine.

`maxSortKeys` (default 3) limits the list. A longer list fails with
`GridConfigError` from `setSort`, `setQuery` and `setQueryAst`, and so does a
repeated column. Nothing changes on failure. To reduce the limit for existing
keys, create a new grid and drop the oldest keys first. `sortChange` carries
`{ sort }` and fires once per change of the sort list.

Renderers should set `aria-sort` on the primary key only. Describe the other
keys through `aria-describedby` text such as "sorted second, descending".

## Header-click sorting

Set `sortable: true` on a column, or `defaultColDef: { sortable: true }` for
all columns (a column's own value wins; the default is false). `setSort` still
works on non-sortable columns, so programmatic sorting is unaffected.

`api.toggleSort(columnId)` applies a header click: the first click sorts
ascending, a second click on the only sorted column flips it to descending, and
a click on any other column replaces the sort. It returns `false` and changes
nothing for a non-sortable column, and throws `GridConfigError` for an unknown
one. `getSortModel()` returns the ordered sort keys and `getAriaSort(columnId)`
returns `'ascending'`, `'descending'` or `'none'` for the header's `aria-sort`.
Render a sortable header as a `columnheader` containing a button; render a
non-sortable header as plain text so it has no hover affordance. Ignore clicks
that start on a resize handle or end a column drag.

### Sort cycle

A header click walks a cycle of `'asc'`, `'desc'` and `null` (unsorted). The
default is `['asc', 'desc', null]`. Set `sortingOrder` on the grid, or on one
column to override the grid value. A cycle without `null` never produces the
unsorted state from clicks, `['asc']` stays ascending, and duplicate steps are
followed by position. The unsorted step clears the sort, which restores the
original row order. An invalid value (empty, not an array, unknown tokens)
calls `onWarning` in development and falls back to the default cycle. A click
on a column that is not currently the only sorted column starts at the first
step of its cycle, and a state that is not in the cycle also restarts there.
`api.getNextSort(columnId)` returns the state the next click produces so UIs
can preview it. Announce each change in a `role="status"` region such as
"Revenue, sorted descending" or "Revenue, not sorted".

## Angular standalone component

`WarGridComponent` (`@warlockcode/warui-angular`) wraps `<war-grid>` with no
NgModule. Import it in a standalone component and call `defineWarGrid()` once.
Inputs are signal inputs: `rowData`, `columns`, `config`, `rowHeight`, `theme`
and `selectionMode`. Outputs are `cellClick` and `selectionChange`, which carry
the `war-cell-click` and `war-selection-change` events. Input changes are
applied to the element incrementally. The host is `display:block` with no role.

`provideWarGrid(options)` supplies defaults (`rowHeight`, `theme`,
`selectionMode`, `config`). A defined input wins, an undefined input falls back
to the default, and `config` merges shallowly. Use it in application, route or
component `providers`, so child injectors can differ. Disposal is registered
through `DestroyRef`, so destroying the host disposes the grid. The component
works in lazy routes and `@defer` blocks because it only needs the element
registered. Supported Angular: the peer range `^22.0.0`, tested against 22.3.0
in CI.

## Empty state overlay

`createOverlay(api, { overlayNoRowsText, overlayNoMatchText,
suppressNoRowsOverlay, onOverlayChanged })` derives an overlay type from a grid
without changing it. Precedence is `error`, `loading`, `noMatch`, `noRows`,
then `none`. `noRows` means the source has no rows, `noMatch` means the source
has rows but the filter removes all of them. `suppressNoRowsOverlay` hides both
empty variants but never loading or error.

`getOverlay()`, `getOverlayText()`, `showNoRowsOverlay()`, `hideOverlay()` and
`dispose()` are methods of the controller. A forced show or hide lasts until the
next state or data change. `onOverlayChanged` receives `{ type, previous }`
only when the type changes, so same-frame add and remove commits coalesce.
Renderers should put the text in a `role="status"` `aria-live="polite"`
container outside the grid role, keep headers focusable and let long text wrap.
Pinned rows are not modelled by the core.

## Loading overlay

`createOverlay(api, { loading, overlayLoadingText, loadingOverlayMode,
loadingDelayMs, onOverlayChanged })` also drives a loading overlay. The
controller's `setLoading(flag)` is the imperative equivalent of the `loading`
option. Loading shows regardless of row count and reports `'loading'` through
`onOverlayChanged`. A show requested through `setLoading(true)` waits
`loadingDelayMs` (default 150) so short loads do not flicker. Hiding is
immediate, and the initial `loading` option shows immediately.

`loadingOverlayMode` is `'replace'` (renderers hide rows) or `'dim'` (rows stay
rendered but inert). `isInert()` reports the dim state and `notifyEditBlocked()`
returns the reason once per loading period for a polite live region. The
overlay never touches scroll or focus, so both survive. Renderers set
`aria-busy` from `isBusy()`, put the text in a polite live region and show a
static indicator under `prefers-reduced-motion`.

## Typed comparison filter nodes

A leaf is `{ field, op, value }` and its value is a native literal of the
field's declared type (`FilterFieldSpec`: `string`, `number`, `date`, `enum`,
`boolean`). Dates are ISO strings (`YYYY-MM-DD` or a full instant). Operators
per type come from `filterOperators`, and `operatorArity` gives the value count:

| Operator                               | Value                        |
| -------------------------------------- | ---------------------------- |
| `eq`, `neq`, `lt`, `lte`, `gt`, `gte`  | one scalar                   |
| `in`                                   | non-empty array              |
| `between`                              | `[lower, upper]` tuple       |
| `contains`, `startsWith` (string only) | one string, case-insensitive |
| `isNull`                               | none                         |

`validateFilterLeaf(input, fields)` coerces values (for example `"19.99"` to
`19.99`) and returns `{ valid, errors, leaf }` with a path for each error.
`between` needs exactly two values and lower must not exceed upper (equal bounds
are valid). `in` lists are de-duplicated. An empty string is a real text value,
while null and undefined match only `isNull`. `evaluateFilterLeaf(leaf, value,
type)` tests one cell. UIs should offer only the operators of the field type and
label editors with the column name, using `aria-invalid` and `aria-errormessage`
for errors.

## Paging nodes: offset and cursor

A `PageNode` is `{ mode: 'offset', limit, offset }` or `{ mode: 'cursor', limit,
after?, before? }`. `validatePageNode(input, { maxPageSize, tiebreakerField },
sort)` returns the normalised `page` and `sort`, and throws `GridConfigError`
with a path otherwise. A limit above `maxPageSize` (default 1000) is an error,
never clamped, and a limit of 0 is invalid. Offset and cursor fields are
mutually exclusive, and `after` and `before` cannot both be set.

Cursor mode needs `tiebreakerField`, a unique field. The validator appends it
to the sort as an ascending key when it is missing. Tokens are opaque strings
issued by the server and are never parsed on the client.

`createCursorPager({ limit, sort, tiebreakerField, fetchPage })` offers `first`,
`next`, `previous`, `setSort` and `getState`. Changing the sort resets the
cursor. `fetchPage` may throw `CursorError` (`code` `invalid` or `expired`),
which the pager rethrows after dropping its cursors, so the next call starts
from the first page. Announce page loads politely, for example "Page loaded,
rows 26 to 50" or "Next 25 rows loaded".

## Cache invalidation and refresh

`api.refreshRemote({ mode, display })` reloads a remote grid. `mode` is
`'visible'` (default), `'all'` or `'purge'`. A visible refresh refetches only
the blocks that intersect the last requested window and marks every other
loaded block stale. A stale block is refetched the next time a request covers
it. `'all'` refetches every loaded block, and `'purge'` drops the whole cache,
keeps the known total count and the last window, and refetches that window.
Cursor pagination always purges. Scroll and logical focus live outside the
cache, so they never change. Focus resolves by row ID again after a reload.

`refreshDisplay` (option, or `display` per call) is `'staleWhileRevalidate'`
(default: old rows stay readable while stale) or `'placeholders'` (invalidated
rows report `loading` placeholders). Calls in the same tick are coalesced into
one refresh that uses the strongest mode, and a refresh supersedes in-flight
requests (their signals abort and late responses are ignored). A result with a
smaller `totalCount` drops rows past the new end, so renderers clamp the
viewport. `remoteRefreshed` fires once the reload settles with `{ mode,
display, calls }`. `isRemoteRefreshing()` is true until then.

`api.invalidateRange(start, end)` marks `[start, end)` stale and refetches the
part in view. Only blocks that overlap the range are affected.
`api.invalidateGroup(path)` resolves the rows through the optional
`remoteSource.groupRange(path)`. A collapsed group is not in view, so it
stays stale until it is expanded. Without a resolvable range the whole cache
is invalidated. `getCacheState()` reports `stale` for each block.

Renderers should show the refreshing state in a `role="status"` element with
text, flash changed cells only when `prefers-reduced-motion` allows it, and
update rows in place so focus is never moved.

## Request cancellation

Every remote request carries its own `request.signal`. The grid aborts a
request and emits `requestCancelled` with `{ requestId, startIndex, endIndex,
reason }`. Reasons: `outOfRange` (the requested range left the viewport, unless
`cancelOutOfRangeRequests: false`; not applied in cursor mode or to the first
block while the pagination mode is unknown), `modelChanged` (sort or text
filter changed), `evicted` (reserved for evicted blocks), `destroyed` (grid
disposal), `manual` (`api.cancelPendingRequests()` or `resetRemote()`) and
`superseded` (a refresh or invalidation replaced the request).

A response from a cancelled request is always ignored, even when the source
ignores the signal. A rejection named `AbortError` is not a failure: no
`remoteWindowFailed` is emitted and the range can be requested again. A block
cancelled while out of range is fetched again when it returns into view.
Cancellation is silent for assistive technology and placeholders remain.

## Logical filter composition

A filter tree combines leaves with `and(...children)`, `or(...children)` and
`not(child)`. Groups are `{ type: 'and' | 'or', children }` and
`{ type: 'not', child }`. A leaf has no `type`. `validateFilterNode(input,
fields, { maxFilterDepth })` validates the whole tree, coerces leaf values and
reports a path for each error. A `not` node needs exactly one child, and group
nesting beyond `maxFilterDepth` (default 8, `defaultMaxFilterDepth`) is an
error.

`normalizeFilter(node, { collapseDoubleNegation })` canonicalizes a tree. Empty
groups vanish, a group left with one child is replaced by that child, and an
empty root returns `undefined`, which means no filter. After normalization every
and/or group has two or more children. Double negation is preserved unless
`collapseDoubleNegation` is true. `evaluateFilterNode(node, getValue, fields)`
tests one row. Deleting the last child of a group leaves an empty group, which
normalizes away. A visual builder should use `role="tree"` with nested
`role="group"`, arrow-key navigation, Enter to edit and Delete with an undo.

## Column filtering with a filter row

`createColumnFilters(api, { enableFiltering, showFilterRow, columnDefs,
onFilterChanged })` adds opt-in per-column text filtering. Filtering is off by
default. `columnDefs[].filterable` (default true) leaves a column out, and
`columnDefs[].headerName` names its input `<header> filter`. Each filter is a
typed `contains` leaf (see typed comparison filter nodes) and columns combine
with AND. The controller replaces any `filter` or `filterText` on the pipeline
and keeps grouping and paging.

`getFilterRow()` returns one cell per column (empty and inert when not
filterable, and an empty list while filtering is off or the row is hidden).
`setFilter(columnId, text)` commits text and an empty string clears it.
`onFilterChanged({ filters, displayedRowCount })` fires once per committed
change. `getDisplayedRowCount()` equals `api.getRowCount()` and
`getResultAnnouncement()` gives polite live-region text such as "3 of 200
rows". Turning filtering off restores all rows but keeps the typed text, and
hiding a column keeps its filter applied. Empty data or no match is reported by
`createOverlay`, never as an error. Renderers put inputs in a `role="row"` of
the header and announce the count in a `role="status"` region.

### Text filter operators

`columnDefs[].filterType: 'text'` with `filterParams: { operators,
defaultOperator, trimInput, valueFormatter }` gives a column a text filter with
`contains`, `notContains`, `equals`, `notEquals`, `startsWith` and `endsWith`.
Matching is case-insensitive. `notContains` and `notEquals` keep blank (null or
empty) cells, while the other operators exclude null cells. An empty value
deactivates the filter whatever the operator. Whitespace is preserved unless
`trimInput` is true. Non-string cell values go through `valueFormatter` or a
`toString`-style conversion.

`setFilterOperator(columnId, op)` re-evaluates the current value, and throws for
an operator outside `filterParams.operators`. `getFilterModel(columnId)` returns
`{ type: 'text', operator, value }`. An empty operator list calls `onWarning`
(default `console.warn`) and offers all six. Each `getFilterRow()` cell carries
`operators` and `operatorLabel` (`Filter operator for Email: contains`) for a
menu button with `aria-haspopup="listbox"`; the docs example opens it with
Alt+Down from the input.

### Number filter with comparisons and ranges

`filterType: 'number'` gives a column `equals`, `notEquals`, `lessThan`,
`lessThanOrEqual`, `greaterThan`, `greaterThanOrEqual` and `inRange`. Comparison
is numeric, so 9 is less than 10. `inRange` uses a second input: set the upper
bound with `setFilterTo(columnId, text)` and the boundary rule with
`filterParams.inRangeInclusive` (`both` by default, `from`, `to`, `neither`).
The model is `{ type: 'number', operator, value, valueTo? }`.

Typed text is parsed with `filterParams.locale` (default `en-US`): `10.000,5`
is 10000.5 in `de-DE` and `10 000,5` (space or narrow no-break space) is
10000.5 in `fr-FR`. `numberParser` replaces locale parsing for typed text and
for string cell values, and `allowedCharPattern` limits typed characters.
Unparseable text, or `From` greater than `To`, sets `getFilterError(columnId)`
to `'unparseable'` or `'range'` and leaves the previously valid filter applied.
`getFilterRow()` cells carry `error`, `errorMessage`, `range`, `labelTo` and
`valueTo` so renderers can set `aria-invalid`, link the message with
`aria-describedby` and use `inputmode="decimal"`. NaN never matches, infinities
compare mathematically and -0 equals 0. Equality is exact unless
`filterParams.epsilon` is set. Null cells match only `notEquals`. Number
comparison is implemented in `number-filter.ts` because
`evaluateFilterLeaf` rejects non-finite values.

## Immutable data replacement

`createImmutableData(api, { immutableData, getRowId, onRowDataUpdated })`
reconciles a new `rowData` array by reference. `setRowData(rows)` with the
same array does nothing. A new array whose elements are the same objects in
the same order does not rebind the grid. Otherwise rows are matched by
`getRowId` (or by position without it) and `onRowDataUpdated` receives
`{ added, updated, removed, unchanged, applied, scrollPreserved, focusMoved? }`.
Only rows whose reference changed count as updated. Frozen arrays and empty
arrays are accepted. With `getRowId`, scroll, selection and focus follow row
IDs. Without it, identity is positional and renderers should reset scroll.
If the focused row is removed, focus moves to the nearest surviving row and
`focusMoved` is set so a renderer can announce it in a polite live region.

## Async row data

`createRowDataLoader(api, { rowData, rowDataLoader, onRowDataLoadStart,
onRowDataLoaded, onRowDataLoadError, onRowDataLoadCancelled, overlay })`
manages the load lifecycle. `rowData` may be a promise or an array, and
`rowDataLoader(signal)` returns an array or a promise, so `reload()` can run it
again. The last request wins: a new load aborts the previous `AbortSignal`,
fires `onRowDataLoadCancelled({ requestId })` and ignores the old response even
if the loader ignores the signal. Passing the same in-flight promise again does
nothing.

Events: `onRowDataLoadStart({ requestId })`, then once per successful latest
load `onRowDataLoaded({ requestId, rowCount })`, or on a rejection or
synchronous throw `onRowDataLoadError({ requestId, error })`. A non-array
result is treated as empty with a development warning. Pass an `overlay` from
`createOverlay` to show the loading overlay from start until settle.
Disposing the grid aborts the request and fires no callbacks. `getState()` and
`isBusy()` expose the state. Renderers should set `aria-busy` from it and may
announce "Loaded N rows" in a polite live region.

## Single row selection by click

`createRowSelection({ selectionMode, allowDeselectOnClick, selectedRowKeys,
onSelectionChange })` is the state machine for selecting one row. `click(key)`
replaces the selected key, so `getSelectedRowKeys()` never holds more than one.
With `allowDeselectOnClick` a click on the selected row clears it. With
`selectionMode: 'none'` clicks change nothing. Ctrl and Shift are ignored, so
they behave like a plain click. An empty data source simply has no keys.

`resolveRowKey(row, index, rowKey)` reads the key from a field name or function.
Without `rowKey` the row position is the key, which is stable only for one array.
`isInteractiveTarget(target, row)` is true for links, buttons, inputs and
elements with `data-war-interactive` inside a row. Renderers skip `click` for them.

Renderers set `role="grid"` with `aria-multiselectable="false"` and use
`getAriaSelected(key)` for `aria-selected` on every row. Space on a focused row
should call the same `click`.

## Pointer range selection

`createRangeSelection(api, { rangeSelection: { enabled, mode }, onRangeChange,
onRangeChangeEnd })` tracks a rectangular range of cells by zero-based row and
column index. It is off by default. A renderer forwards `pointerDown(cell)`,
`pointerMove(cell)` and `pointerUp()`. A press selects a 1x1 range and marks it
as the active (anchor) cell. In `range` mode a drag produces one range with
normalized inclusive bounds `{ startRow, endRow, startColumn, endColumn }`. In
`cell` mode drags do not extend it. While disabled, input selects nothing.

`onRangeChange` (the `selection:rangeChange` payload `{ ranges, activeCell }`)
fires during a drag at most once per animation frame, and `onRangeChangeEnd`
fires exactly once on release. Forward pointer release from the document, and
also `pointercancel` and window blur, so a release outside the grid or window
still ends the drag. Out-of-range cells are clamped. `getSelectedRanges()`,
`getActiveCell()`, `isCellSelected(r, c)` and `clearRangeSelection()` read and
reset the state.

`autoScrollDelta(position, start, end, maxSpeed)` returns the scroll step per
tick: zero beyond 24px from both viewport edges, then growing linearly up to
`maxSpeed`. Style ranges with `--war-grid-range-bg` and
`--war-grid-range-border`. Use `role="grid"` with `aria-multiselectable="true"`,
set `aria-selected="true"` on selected cells and keep the active cell as the
roving `tabindex` stop.

## Typed column definitions

`resolveColumnDefs<TRow>(defs, { development, onWarning })` takes
`TypedColumnDef<TRow>` objects and returns `{ columns, headers }` for
`createGrid` and a renderer. `field` is typed as `FieldPath<TRow>`: a key or a
dot path of nested objects up to depth 4, so `field: 'totl'` fails to compile.
`valueGetter` receives `{ row }` with `row` typed as `TRow`. A getter takes
precedence over `field`.

When `id` is omitted it is the field. A duplicate id is suffixed `-2`, `-3` in
order and development mode warns. A column with neither `field` nor
`valueGetter` renders empty cells and warns once. Null or undefined parents of a
nested path resolve to `undefined`. Numeric keys work. Escape a literal dot as
`\.` and a backslash as `\\`. Empty and prototype segments throw
`GridConfigError`. `width` is clamped to `minWidth` and `maxWidth`.

`headers` carry the accessible `label`: the `header` text, else `ariaLabel`, else
the id. An empty `header` without `ariaLabel` warns in development mode.

## Column resizing

`createColumnModel({ columns, defaultColumnDef, minWidth })` is the headless
column model. Each column takes `id`, `width` (default 120) and `resizable`
(default from `defaultColumnDef`, then false). `getColumnWidth(id)` reads the
current width and `setColumnResizable(id, boolean)` toggles resizing.

`startResize(id)` begins a pointer drag and returns a session, or `null` when
the column is not resizable (render no handle in that case). Call
`session.update(deltaX)` with the pointer movement since the drag started,
then `session.end()` on release or `session.cancel()` to restore the old
width. Widths never go below `minWidth` (default 20). Header and body cells
should read the same `getColumnWidth` value so they stay identical.

Events: `columnResizeStart` `{ columnId, width, source }`, `columnResizing`
on each change and `columnResized` on release, both with `{ columnId,
oldWidth, newWidth, source: 'pointer', finished }`. `columnResized` fires
only when the width changed. Make the handle at least 6px wide (larger for
`pointerType === 'touch'`), keep it out of the tab order, set
`user-select: none` during the drag and announce the final width in a polite
live region.

## Column reordering

The column model also tracks column order. `columnDef.movable` (default true,
or `defaultColumnDef.movable`) allows a column to move, and the
`suppressColumnMove` option (`setSuppressColumnMove`) disables every move.
`getColumnOrder()` returns the ids in display order.

`startMove(id)` begins a header drag and returns a session, or `null` when the
column is not movable (start no drag). Call `session.setDropSlot(slot)` while
the pointer moves, where slot 0 is before the first column and `n` after the
last, and draw the drop indicator at that slot. `session.end()` applies the
move and `session.cancel()` (Escape) leaves everything unchanged. Dropping on
the original position fires nothing. `moveColumn(id, toIndex)` moves through
the API and throws `GridConfigError` for non-movable columns or when moves are
suppressed.

`columnMoved` carries `{ columnId, fromIndex, toIndex, source }` where
`source` is `'pointer'` or `'api'`. `columnAutoScrollDelta(pointerX, left,
right)` gives the horizontal scroll step for dragging within 40px of the
viewport edges. `animateColumnMove` (default true) is a hint for renderers;
skip the animation when `prefers-reduced-motion` is set. A drag that starts on
a resize handle must resize, so the handle should stop pointer events from
reaching the header.

## Column pinning

`columnDef.pinned` (`'left'`, `'right'` or `null`) pins a column, and
`setColumnPinned(id, side)` changes it through the API with the same result.
`getColumnRegions()` returns the column ids for the `left`, `center` and
`right` regions, each in display order. `getDisplayOrder()` lists left, then
centre, then right, and `getAriaColIndex(id)` gives the matching 1-based
`aria-colindex`, so DOM order, `aria-colindex` and keyboard navigation follow
the visual order across regions.

`columnPinned` fires with `{ columnId, side, previousSide, source }` and is
skipped when the side does not change. Unpinning returns a column to its
place in the logical order. Pinning a column that sits inside a header group
splits that group. Renderers that keep one shared row per record (sticky
cells) get synchronized vertical scrolling and row heights for free. Show a
shadow divider on the inner edge of a pinned region only while centre
content is scrolled beneath it.

## Column visibility

`columnDef.hidden` starts a column hidden. `setColumnsVisible(ids, visible)`
shows or hides several columns and fires one `columnVisibilityChanged` event
`{ columnIds, visible, source }` per call, listing only the ids that changed
(no event when nothing changed). `isColumnVisible(id)` reads the state.

Hidden columns stay in the model, so width, logical index (`getColumnOrder`)
and pin side are restored when they are shown again. `getDisplayOrder()`,
`getColumnRegions()` and `getAriaColIndex(id)` skip hidden columns (the index
of a hidden column is 0), and `getVisibleColumnCount()` is the value for
`aria-colcount`. Hiding every column is allowed: render an empty-state message
in a `role="status"` element. When the focused column is hidden, move focus
to `getFocusFallback(id)`, the nearest visible column (the next one first), or
to the grid itself when it returns null.

## Field allowlist

`createQuerySchema({ fields, ignoreCase? })` declares the only fields a query
may reference. Each field has independent flags `sortable`, `filterable`,
`groupable` and `aggregatable`, all false by default. The schema is copied and
frozen, so later changes to the definition do not affect it.

`validateQueryAst(ast, schema)` returns `{ valid, errors }`. Each error has a
`code`, a node `path` (`ast.sort[0].columnId`, `ast.filter.columnId`,
`ast.group`) and a message. Codes are `FIELD_UNKNOWN`, `FIELD_NOT_SORTABLE`,
`FIELD_NOT_FILTERABLE`, `FIELD_NOT_GROUPABLE` and `AST_INVALID`. Validation
fails closed, and the message for an undeclared field never contains its name.
`assertQueryAst` throws `QueryValidationError` with the `issues` list.

Names are compared exactly: no case folding (unless `ignoreCase` is set, which
uses `toLowerCase` only), no Unicode normalization, so lookalike names are
unknown. A name with dots is one key, not a path. Disabled filter controls
should use `aria-disabled` and a tooltip reachable by keyboard focus.

## Built-in text column type

`createTextColumn({ type: 'text', textOverflow, wrapText, autoRowHeight,
collator, emptyPlaceholder, formatter })` supplies the defaults of the text
column type. `renderCell(element, value)` writes with `textContent` only, so
HTML-like strings appear literally. Non-strings go through `formatter` or
`String()`. Null, undefined and `''` show `emptyPlaceholder` (default an em
dash) in a muted color (`--war-grid-muted`). The glyph is `aria-hidden` and a
visually hidden "empty" text is announced instead. Whitespace-only strings are
values, not empty, and render literally.

`textOverflow` is `'ellipsis'` (default) or `'clip'`. Without `wrapText` the
cell does not wrap and truncated text gets a `title` with the full value;
`syncTitle(element)` removes it when the text fits. `wrapText` uses
`overflow-wrap: anywhere` so long unbroken strings break. `autoRowHeight` only
has effect with `wrapText`; `getRowHeightMode()` returns `'auto'` or `'fixed'`.

`compare` and `sort(rows, getValue, direction)` use `Intl.Collator` with the
configured `collator` locale (or a ready collator), so `ä` sorts after `z` in
`sv` and next to `a` in `de`. Empty values sort last in both directions.
`setLocale` changes the collation. An invalid locale throws `GridConfigError`.

## Grouping by a column

Set `grouping.groupBy: ['region']` to create one group per distinct
column value. `getGroupBy()` reports the effective column selection.
Unknown and non-groupable columns are ignored with a warning naming the
column. An empty selection leaves the original flat model intact.

`getGroupedRows()` provides each group's key, leaf rows and child count
in first-encounter order after filtering and sorting. Flat row reads keep
their existing contract. Renderers use `getGroupingOptions().showChildCount`
to decide whether to show counts alongside group labels.

Use multiple IDs in `grouping.groupBy` to nest groups in order, or call
`setGroupBy(ids)` to change that order after creation. Duplicate IDs log a
warning and are ignored. Each parent reports its total leaf count and
exposes its next level through `children`. Renderers can use
`grouping.indentPerLevel` (default 16 pixels) for logical indentation.

Enable the `war-grid-group-panel` control with `grouping.panel.visible`
and bind its `grid` property to the grid API. The panel supports native
column dragging as well as keyboard grouping and reordering. Subscribe
to `groupingChanged` for the committed previous and current column lists.

`grouping.defaultExpanded` accepts a boolean or the number of initially
expanded levels. A group path contains its ordered grouping keys.
`expandGroup(path)` opens that group and its ancestors, while
`collapseGroup(path)` closes the specified group. Missing paths are ignored.
Subscribe to `groupExpandedChanged` for committed expansion changes.

Set a column's `aggregate` to `sum`, `avg`, `min`, `max` or `count`
and read results with `getGroupAggregate(path, columnId)`. Numeric
aggregators accept finite numbers only and return `undefined` when none
exist. Count includes every leaf. Sums use compensated IEEE-754 arithmetic
and a scaled fallback on overflow. Parent averages use their own numeric
leaf count. With `aggregateOnlyVisibleLevels`, a group hidden under a
collapsed ancestor returns `undefined` without changing ancestor totals.

## Validating imported rows (GRID-A20-F19)

`validateImport` maps and coerces CSV values, checks required fields, numeric
ranges and uniqueness, then awaits custom validators with bounded concurrency.
It returns a preview, the rows accepted by `onInvalid`, and
`getImportReport()`. Pass `existingRows` to include them in uniqueness
checks. `reject` is the default, `skip` accepts only valid rows, and
`importWithErrors` accepts all rows. The caller commits the accepted rows.
The report uses physical source lines even when a field contains line breaks.
`importReportCsv` prefixes diagnostic text with an apostrophe to keep it
inert in spreadsheet software.

## CSV import and column mapping (GRID-A20-F18)

Call `importData(columns, { format: 'csv', file, mapping })` for headless
import. It returns `importedRows`, the parsed rows, detected delimiter,
resolved mapping, and one-based ragged record numbers. The input can be
text or bytes. Specify `encoding` for legacy character sets.

Mapping keys are zero-based CSV column positions and values are grid
column IDs. A null value explicitly ignores the position. Auto-mapping
compares normalized field names, headers and `importAliases` and accepts
only unique matches. Duplicate mappings and missing `importRequired`
columns produce errors before rows are imported. `openImportDialog`
previews up to 20 records and calls the supplied callback after confirmation.

## Strict Content Security Policy (GRID-A29-F05)

Use `createGridCspStyles(root, options)` on a document or shadow root.
The constructable strategy installs a stylesheet without inline attributes.
When unavailable, it falls back to nonce mode if the server supplied
`cspNonce`, or external mode otherwise. External mode leaves style ownership
to the application, which can load its theme CSS through a same-origin link.
Pass the server nonce through the framework adapter without generating a
client-side replacement. Recreate the style manager if the policy changes.
`onCspViolation` observes browser reports and `dispose()` removes the manager's
listener and stylesheet. Only pass trusted, generated CSS to `replace`.

## Value getters

`createValueGetters({ columns, context })` computes cell values from the whole
row. Each getter receives `{ data, node, colDef, getValue, context }`.
`getValue(columnId)` returns another column's value for the same row. Pass
`columnDefs()` to `createGrid` and call `attach(api)`, so sort, filter,
`api.getCellValue` and `exportRows()` all use the computed value. Getters run
only when a cell is read or sort and filter need the value.

After `setContext(next)`, call `refreshCells()` to rebind the rows and
recompute every value. A getter that throws is isolated: the value is
`undefined`, a development log is written and `getCellState` returns
`text: '#ERROR'`, `invalid: true` and a `description`. Renderers set
`aria-invalid` and an accessible description on such cells. A Promise result is
not supported and raises a development warning. A circular `getValue`
reference is reported and resolves to `undefined`.

## Column virtualization (GRID-A06-F02)

`createColVirtualizer({ columns, viewportWidth, scrollLeft })` maintains a
prefix-sum offset index and returns the half-open range of rendered columns.
Column offset lookups are O(1); first/last-visible-column lookups on scroll
are O(log n) binary search over the prefix sums.

```ts
import { createColVirtualizer } from '@warlockcode/warui-core';

const colV = createColVirtualizer({
  columns: [{ width: 100 }, { width: 200 }, { width: 150 }],
  viewportWidth: 200,
  scrollLeft: 0,
  overscanColumns: 1,
  onRenderedRangeChange: ({ start, end }) => renderCols(start, end),
});

scroller.addEventListener('scroll', () =>
  colV.setScrollLeft(scroller.scrollLeft),
);
```

| Method | Description |
|---|---|
| `getRenderedColumnRange()` | Half-open `{start, end}` of rendered column indices |
| `getColumnOffset(i)` | Left edge of column i in px — O(1) |
| `getColumnWidth(i)` | Width of column i — O(1) |
| `getTotalWidth()` | Sum of all column widths |
| `setColumns(cols)` | Replace all columns and rebuild the offset index |
| `setScrollLeft(px)` | Update horizontal scroll position |
| `setViewportWidth(px)` | Update viewport width |
| `setColumnVirtualization(bool)` | Enable or disable virtualization at runtime |
| `onRenderedRangeChange(fn)` | Subscribe; returns unsubscribe |
| `dispose()` | Release listeners; further calls throw `GridDisposedError` |

The `computeRenderedColRange(input)` pure function and `buildOffsets(widths)`
are also exported for callers that maintain their own state.
Columns narrower than `MIN_COLUMN_WIDTH` (1 px) are clamped; zero-width and
negative-width declarations are clamped to 1 px. When total column width is
at or below the viewport width no virtualization overhead is applied.

## Configurable overscan buffer (GRID-A06-F03)

Both `createRowVirtualizer` and `createColVirtualizer` accept `overscanRows` /
`overscanColumns` as mutable runtime options. `setOverscanRows(n)` and
`setOverscanColumns(n)` update the buffer immediately and fire
`onRenderedRangeChange` when the rendered range changes.

```ts
const rowV = createRowVirtualizer({
  rowCount: 100_000, rowHeight: 32, viewportHeight: 320,
  overscanRows: 5,
  overscanMode: 'directional', // 'symmetric' | 'directional'
  development: true,           // warn on clamping
});

rowV.setOverscanRows(10);       // larger buffer during animations
rowV.setOverscanMode('symmetric');
rowV.getOverscanMode();         // 'symmetric'
```

### Overscan modes

| Mode | Behaviour |
|---|---|
| `symmetric` (default) | `overscan` rows/columns on each side of the viewport |
| `directional` | 2/3 of the total budget ahead, 1/3 behind; rebalances on direction reversal |

The total rendered count is the same in both modes: `visible + 2 * overscan`.

### Clamping and validation

Negative and non-integer values are clamped (`Math.max(0, Math.round(v))`).
In `development: true` mode a `console.warn` is emitted when clamping occurs.
Non-finite values throw `GridConfigError`. The `clampOverscan` and
`resolveOverscan` helpers are exported for custom virtualization integrations.
## Transaction: add rows (GRID-A03-F16)

`createRowTransactions(api, { getRowId, onRowsAdded })` returns an
`applyTransaction({ add, addIndex })` that inserts rows without rebinding the
dataset by hand. `addIndex` is a source position. An omitted or oversized
value appends and a negative value clamps to 0. With an active sort or filter
the model still orders the new rows. Existing rows keep their ids, so
selection, focus and scroll are unchanged.

The result is `{ add, rejected }`. `add` lists the created `RowNode`s in input
order. A row whose id exists already, or repeats in the add list, is rejected
and reported in `rejected` (`id`, `inputIndex`, `reason`) while the other rows
are still added. Adding zero rows does nothing. Renderers should key rows by
id, update `aria-rowcount` and may announce "N rows added" politely
(`onRowsAdded`).

## Operator allowlist

`createOperatorPolicy({ fields, typeOperatorDefaults, fieldOperators })` limits
the operators of each field. Resolution order: `fieldOperators[field]`, then
`typeOperatorDefaults[type]`, then the catalog in `filterOperators`. Sets can only
narrow the catalog. An unknown operator, an operator outside the type's catalog
or an override for an undeclared field throws `GridConfigError` when the policy
is created.

`getAllowedOperators(field)` feeds operator menus and `validateOperators(tree)`
uses the same rule. A disallowed leaf yields `OPERATOR_NOT_ALLOWED` at the node
path (`filter.children[1].child.op`). `not` nodes are checked through their inner
leaf. An empty set makes `isFilterable(field)` false. Operator menus should be
listboxes that list only allowed operators and never show disabled ones.

## Built-in number column type

`createNumberColumn({ type: 'number', numberFormat, locale, align, negativeStyle,
nullAs, nanText, infinityText })` supplies the number column behaviour. Text is
`Intl.NumberFormat(locale, numberFormat).format(value)`. Cells and header are
right-aligned by default (`getAlign()`, `getHeaderAlign()`). Numbers, BigInt and
numeric strings (including integer strings beyond the safe range) are accepted.
Null, undefined and `''` show `nullAs` and are announced as "empty". NaN and
±Infinity show configurable tokens and never throw. `-0` keeps the Intl output.

`negativeStyle` is `'minus'` (default), `'parentheses'` or `'red'`. Red keeps the
minus sign, so meaning never depends on color. `compare` and `sort(rows,
getValue, direction)` use raw numeric values and keep empty, NaN and
non-numeric values last in both directions. `setLocale`, `setNumberFormat` and
`setNegativeStyle` update the column. Invalid options throw `GridConfigError`.
`renderCell(element, value)` writes with `textContent`.

## Date and date-time column types (GRID-A07-F06)

`createDateColumn({ type, dateFormat, timeZone, inputFormat, locale,
relativeTime })` formats `'date'` and `'datetime'` values with
`Intl.DateTimeFormat`. Accepted inputs: `Date`, epoch milliseconds and ISO
strings (`YYYY-MM-DD`, or with `T` time, optional seconds, fraction and
`Z`/`+hh:mm` offset). Expanded years (`+012345`) and years below 1000 work.

A date-only string is a calendar date: it is shown in UTC and never shifts
day, whatever `timeZone` is. Instants are shown in `timeZone` (an IANA name,
`UTC` or `browser`). A string without an offset follows `inputFormat`:
`'utc'` (default) or `'local'`, meaning wall time in `timeZone`. A time in a
DST gap moves forward and a repeated time takes the earlier occurrence.

`toInstant(value)` returns epoch milliseconds, which sorting (`compare`,
`sort`) and filtering must use instead of the display text. Unparseable
values show `Invalid date` and, like null values, sort last in both
directions. `getDisplay` returns `text`, `label` (always the absolute date and
time), `machine` (ISO value) and `title`.

With `relativeTime`, text is humanized with `Intl.RelativeTimeFormat` and the
absolute text becomes the tooltip. `renderCell` sets `data-value`, `title` and
`aria-label`. `startAutoRefresh()` re-renders connected relative cells at most
once per minute.

## Type system and value coercion (GRID-A05-F09)

`ValueTypeSpec` declares `fieldType`: `string`, `int`, `decimal`, `bool`,
`date`, `datetime`, `enum` (with `enumValues`) or `uuid`. `decimal` and
`datetimeTz` are ready-made specs. `coerceValue(spec, input, { locale, strict,
zone, overlap })` returns `{ ok: true, value }` or `{ ok: false, code:
'TYPE_MISMATCH', message }`. An invalid spec throws `GridConfigError`.

Canonical values are locale-neutral. Decimals are strings (`"1000.50"`), so
they round-trip without float loss. Integers are numbers inside the safe range
and digit strings beyond it. Datetimes are ISO strings with an explicit
offset (`2024-06-01T10:00:00-04:00`). Enum values must be in `enumValues`.

Typed input is parsed with `locale` (`1.000,50` is `1000.50` in `de-DE`). A
datetime typed without an offset is interpreted in `zone`: a time in a DST gap
moves forward, and a repeated time follows `overlap` (default earlier).
Strict mode accepts canonical values only, so locale text, numbers for
decimals and offset-less datetimes give `TYPE_MISMATCH`.
`validateTypedValue(spec, value)` is strict coercion, for validating an AST.
A renamed enum value is not migrated: it fails until the data is updated.
Link a coercion preview to its input with `aria-describedby` and state the
locale format hint as text.

## Transaction: update rows (GRID-A03-F17)

`applyTransaction({ update })` on `createRowTransactions` replaces rows matched
strictly by `getRowId`. The result adds `update` (nodes in source order) and
`missing` (`id`, `inputIndex`, `reason: 'missing-id'`). An unknown id is reported
there and never thrown. When one id appears twice the last row wins and
`onWarning` (default `console.warn`) is called. Sort and filter are re-applied,
so rows move or disappear, and focus and selection follow row ids. Unchanged
rows keep their object reference, so renderers can re-render only rows whose
reference changed. `update` and `add` may be combined; updates apply first.
The transaction helper requires `getRowId`, so reference matching is not used.

## Complexity budgets and resource limits (GRID-A05-F11)

`checkQueryLimits(filter, { limits, groupKeys })` checks a filter tree before
translation and returns `{ ok, issues, stats }`. Each issue has the code
`LIMIT_EXCEEDED`, the `limit` name, the `actual` value, the `max`, a node
`path` and a message. Limits: `maxDepth` (root is 1), `maxNodes` (groups and
leaves), `maxInListSize` (any array value), `maxStringLength` (field names and
string values, including list items) and `maxGroupKeys`. Defaults in
`defaultQueryLimits` are 8, 100, 100, 1000 and 5. A limit of 0 is valid and
rejects everything it measures. An invalid limit throws `GridConfigError`.

The walk is iterative and stops at the first exceeded limit, so deep `not`
chains cannot overflow the stack and work is bounded by the limits. Wide
groups are rejected before their children are visited, and list size is
checked before list items. With early exit `actual` is the first value seen
over the limit and `stats` is partial. The function always enforces: turning
off client-side enforcement in a builder only stops the UI from blocking
additions, while the server must still call it. Threat model: it bounds CPU
and memory used by hostile queries but does not validate field names or types.
Meters should use `role="meter"` with `aria-valuenow`, `aria-valuemin` and
`aria-valuemax`.

## Schema validation with a structured report (GRID-A05-F10)

`validateQuery(ast, { validationMode, schema })` takes an AST object or JSON
text and returns `{ ok, issues }`. Each issue has a stable `code`, an RFC 6901
JSON Pointer `path` (the empty string is the root) and a `message`. Valid ASTs
return `{ ok: true, issues: [] }`. `collect-all` (default) lists every problem
and `fail-fast` returns only the first. The function is pure and makes no
network calls.

Codes (listed in `validationIssueCodes`, changed only in major versions):
`JSON_PARSE` (with one-based `line` and `column`), `NOT_OBJECT`,
`VERSION_UNSUPPORTED`, `UNKNOWN_PROPERTY`, `TYPE_INVALID`,
`SORT_DIRECTION_INVALID`, `SORT_NULLS_INVALID`, `DUPLICATE_SORT_COLUMN`,
`PAGE_INVALID` and, when a `schema` from `createQuerySchema` is passed and the
structure is sound, `FIELD_UNKNOWN`, `FIELD_NOT_SORTABLE`,
`FIELD_NOT_FILTERABLE` and `FIELD_NOT_GROUPABLE`. Unknown extra properties are
rejected. To answer an HTTP request, return status 400 with the `issues` array
as the body when `ok` is false. Render issues in a table with column headers
and announce the selected message in a `role="status"` region.

## Multi-row selection with Ctrl/Cmd toggle (GRID-A11-F02)

`createMultiRowSelection({ selectionMode, multiSelectTrigger, selectedRowKeys,
isRowSelectable, platform, onSelectionChange })` selects several rows.
`selectionMode: 'multiple'` is the default. With `multiSelectTrigger:
'modifier'` (default) `click(key, event)` toggles the row when the platform
modifier is held (Ctrl, or Meta on macOS) and otherwise resets the selection to
the clicked row. With `'click'` every plain click toggles. On macOS a Ctrl+click
is the context menu and is ignored. Non-selectable rows are never changed.

`getSelectedRowKeys()`, `getSelectedCount()`, `clear()`, `isSelected(key)`,
`getModifierLabel()` (`Ctrl` or `Cmd`) and `isModifierClick(event)` support
renderers. Set `aria-multiselectable` from `getAriaMultiselectable()` and
`aria-selected` from `getAriaSelected(key)`. Renderers should suppress text
selection on a modifier mousedown and expose the count in a polite status
region.

## Transaction: remove rows (GRID-A03-F18)

`applyTransaction({ remove })` on `createRowTransactions` deletes rows matched
by id. Entries may be partial objects that carry only the id fields. The result
adds `remove` (removed nodes in source order). An id that does not exist is
reported in `missing` and never thrown. Removal runs before update and add.
Selection drops removed ids. Focus is cleared, or with `focusRestoreOnRefresh`
moves to the next surviving row (the previous one at the end). Removing every
row gives the `noRows` overlay (`noMatch` when a filter hid the rest).
`onRowsRemoved(count)` supports a polite announcement. The core has no edit
model, so a renderer cancels an edit in a removed row when it re-renders.

## Custom cell renderers (GRID-A07-F16)

`createCellRenderers(api, { columns, onError })` mounts a `cellRenderer` per
column. `cellRenderer(props, container)` receives `CellRendererProps`:
`value`, `formattedValue`, `row`, `column`, `rowIndex`, `api` and `params`
(`cellRendererParams`). The contract is the same for every framework adapter,
which wraps its component in this function. It may return `{ refresh, destroy }`.

`mount(container, row, columnId, rowIndex)` returns a handle. `refresh(row)`
calls the instance `refresh(props)` so the cell is reused without remounting.
Without a hook, or when it returns `false`, the cell is destroyed and rendered
again. `unmount()` calls `destroy` and clears the container, and disposing the
grid unmounts every cell. A renderer that throws is reported through `onError`
and its cell shows the formatted text with `data-error`; other cells are not
affected. `getRenderCount()` counts renderer calls and refreshes.
Custom content must not trap focus: Enter enters interactive children and
Escape leaves them.

## Opt-in formulas (GRID-A13-F01)

`createFormulaModule(api, { formulas: { enabled, prefix }, columns,
onFormulaCommitted })` adds formula support. It lives in its own module that
nothing in the core imports, so grids that never import it carry no parser
code (a unit test checks that no grid source imports it). It is off by default:
with `formulas.enabled` false the raw string is the display value.

A cell is a formula when the module is enabled, the column allows it
(`columns[].allowFormulas`, default true, and `editable` is not false) and the
value starts with the prefix (default `=`) followed by at least one character.
A lone prefix and values with leading whitespace are plain text. Formulas use
numbers, `+ - * /`, parentheses and references such as `B2` (column letter by
column order, 1-based source row). Errors, cycles and division by zero show
`#ERROR`.

`isFormulaCell(rowId, columnId)`, `getDisplayValue`, `getCellDescription`
(`formula`, for `aria-description`), `commit(rowId, columnId, value)` and
`setEnabled`, `setPrefix`, `setAllowFormulas` (which notify `onChange` so
renderers re-render without reload). `onFormulaCommitted` fires once per
committed formula with `{ rowId, columnId, value, result, error }`.

## Value getters and formatters (GRID-A07-F14)

`createFormattedColumns(api, { columns, locale, exportUsesFormatted, onError })`
adds a display formatter to columns. The pipeline is getter, then formatter,
then renderer. A formatter is a pure function that receives
`{ value, row, column, locale }` and returns display text. Sort and filter
use the raw getter value. Set `filterUsesFormatted` on a column and call
`setFilter(columnId, text)` to filter on the formatted text instead.

`getCellValue(rowId, columnId, { formatted })` returns the raw value or the
formatted text. Non-string results are converted to text and null becomes an
empty string. A formatter that throws or returns a Promise (unsupported) shows
the raw value and reports one error per column through `onError`. `exportCsv`
writes raw values by default and formatted text when `exportUsesFormatted` is
true. The formatted text is the accessible name of the cell.

## Shift-click range selection (GRID-A11-F03)

Pass `getRowKeys` (keys in the current displayed order, so only the current
page) and optionally `selectionAnchor` to `createMultiRowSelection`. A plain
or modifier click sets the anchor, read with `getSelectionAnchor()` and set
with `setSelectionAnchor(key)`. Shift+click selects every selectable row from
the anchor to the target inclusive and replaces the selection. A repeated
Shift+click recomputes from the same anchor, since the anchor does not move.
Ctrl/Cmd+Shift+click unions the range with the existing selection. Without an
anchor, or when the anchor is no longer displayed (filtered out), Shift+click
falls back to a plain click and sets the anchor (documented choice).
Non-selectable rows inside a range stay unselected. Switching to mode `none`
clears the anchor. Renderers pass `shiftKey` in the click modifiers, announce
the resulting count in a polite status region, and prevent text selection on
Shift mousedown.

## Copy range to clipboard (GRID-A12-F08)

`createClipboardCopy(api, { selection, clipboard: { enabled, includeHeaders,
serializeCell }, valueMode, formatCell, onBeforeCopy, onCopy })` copies the
selected range as `text/plain` TSV and `text/html` table. `selection` is any
object with `getSelectedRanges()`, such as a range selection controller.
`copySelection()` resolves to `{ ok, cancelled, message, plain, html }` and
`handleKeydown(event)` handles Ctrl/Cmd+C.

Raw mode serializes typed values: dates as ISO text, numbers and booleans as
text, null as empty. Formatted mode uses `formatCell`, and `serializeCell`
overrides both. TSV fields containing a tab, line break or quote are wrapped
in quotes with embedded quotes doubled. Rows are joined with `\n` and there is
no trailing newline, so one cell copies as its bare text. HTML is escaped.

`onBeforeCopy(payload)` may return `false` to cancel or `{ plain, html }` to
change the payload. A selection of several ranges is copied only when the
ranges together form one rectangle, otherwise the copy is blocked with a
message. Announce `message` ("Copied 12 rows by 4 columns") in a polite live
region and list `getShortcuts()` in the help dialog. Copying very large
ranges is not optimized here.

## Keyboard range selection (GRID-A12-F02)

`createKeyboardRangeSelection(api, { rangeSelection: { keyboard }, keymap:
{ extendSelection }, platform, pageSize, isColumnHidden, isCellEmpty,
isEditing, onRangeChange, onAnnounce })` extends a range from an anchor cell.
Call `setActiveCell(cell)` to set the anchor, then forward `keydown` events to
`handleKey(event)`. It returns true when the key was used, so call
`preventDefault`. `getActiveCell()` is the fixed anchor and
`getSelectedRanges()` the normalized range.

Defaults: Shift+Arrow moves the moving edge one cell (and shrinks back past the
anchor). Shift+Ctrl/Cmd+Arrow jumps to the last non-empty cell before a gap, or
if the next cell is empty to the next non-empty cell, or the boundary.
Shift+Home/End go to the first/last visible column, Shift+PageUp/PageDown move
one page. Ctrl/Cmd+A (or Shift+Ctrl/Cmd+A) selects all and Escape collapses to
the active cell. `Mod` is Cmd on macOS, where Ctrl+arrows are not handled.
Hidden columns are skipped, and nothing is handled while `isEditing()` is true
or at a boundary (the range just stays).

Remap an action with `keymap.extendSelection`, for example `{ jumpDown:
['Shift+Mod+J'] }`, which replaces that action's defaults. `getShortcuts()`
lists actions for a help dialog. `onAnnounce` receives a debounced polite
message such as "B2 to B40, 39 rows selected".

## Rule-driven cell CSS classes (GRID-A07-F19)

`createClassRules(api, { columns: [{ id, cellClass, classRules }], rowClass,
rowClassRules, onError })` computes classes declaratively. `cellClass` is a
string, an array or a function of `{ value, row, rowIndex, columnId, api,
getValue }`. `classRules` maps a class name to a predicate with the same
parameters, so a rule can read other columns through `getValue`.
`rowClassRules` and `rowClass` do the same for rows (`value` and `columnId` are
undefined).

`applyCell(element, row, columnId)` and `applyRow(element, row)` evaluate the
rules and set the classes. Rules run again on every call, so call them whenever
the value or row data changes. Classes added earlier by the controller that no
longer match are removed, so they never accumulate, and foreign classes are
left alone. `refreshCells()` re-evaluates every applied element with its stored
row, for example after an external threshold changed. `release(element)`
removes the classes.

Class names must be non-empty without whitespace. Static names with spaces and
rule keys with spaces throw `GridConfigError` at creation, and names returned by
a function are skipped and reported. A throwing predicate counts as false and is
reported through `onError`; other rules still run.

Performance budget: evaluation is linear in the number of rules, with no work
for columns without rules. 60 rules applied 5,000 times must finish within 2
seconds in CI. Apply rules only to rendered cells.

Meaning must not depend on a class alone: also expose it as text, a tooltip or
visually hidden text.
## Checkbox selection column (GRID-A11-F04)

`createCheckboxSelection({ checkboxSelection, selectOnRowClick,
checkboxColumnPinned, checkboxColumnWidth, renderSelectionCell, nonSelectable,
getRowLabel, getRowKeys, isRowSelectable })` adds a leading selection column on
top of multi-row selection. `getColumn()` returns `{ id, width, pinned, header }`
or `undefined` while off. The width is clamped to at least 24.

`toggleCheckbox(key, event)` toggles only that row, and Shift selects the range
from the anchor (F03 rules). `rowClick(key, event)` does nothing unless
`selectOnRowClick` is true, and then follows modifier selection. `getCell(key)`
returns `kind` (`checkbox`, `disabled` or `none`), `checked` and the name
`Select row: <label>`. A non-selectable row gets a disabled checkbox, or none
with `nonSelectable: 'none'`.

`renderCell(element, key)` writes a native checkbox input, or the element
returned by `renderSelectionCell({ rowKey, checked, disabled, label, document })`.
A custom non-input element receives `role="checkbox"`, `aria-checked` and
`aria-label` and toggles on click and Space. Controls use `tabindex="-1"`, so
they are reached through grid navigation. Pinned renderers use
`position: sticky` on the column.
## Inline cell editing (GRID-A14-F01)

`createCellEditing(api, { editMode: 'cell', columns, onCellValueChanged,
onEditingChanged })` edits one cell at a time. `columns[].editable` defaults to
false, and only columns bound to a top-level `field` can be edited.
`startEditing(rowId, colId)` returns false for a non-editable cell and throws
`GridConfigError` for an unknown row or column. Starting another edit commits
the running one. `stopEditing(cancel?)` commits or cancels and does nothing
when idle. `setEditorValue(text)` updates the editor text, and number cells
parse it (invalid input keeps the editor open and `stopEditing` returns false).
`isEditing()`, `getEditingCell()` and `getState()` (`idle`, `editing`,
`committing`) read the state.

`onCellValueChanged({ rowId, columnId, oldValue, newValue })` fires only when
the value changed. Removing the edited row cancels the edit. Renderers open the
editor on double-click, Enter or F2, name it with `getEditorLabel` (header and
row id), commit on Enter or blur, cancel on Escape, return focus to the cell and
announce "Editing <column>" in a polite live region.

## Safe rendering by default (GRID-A07-F26)

Every built-in renderer, formatter result and tooltip is written with
`textContent` or the `title` property. Nothing in the default configuration
writes data through `innerHTML`, so payloads such as `<img onerror>` display
literally. This also works under Trusted Types enforcement
(`require-trusted-types-for 'script'`), because no sink that needs a trusted
value is used. Formatter return values are inserted as text, objects use JSON
without calling `toString`, and bidi override characters are isolated at the
cell boundary. `escapeHtml(value)` is exported for the rare case where you
build markup yourself. A test renders a corpus of more than 100 payloads through
the text, number and date column types, the default cell renderer and the
generic cell writer. Do not use raw HTML bindings in framework templates for
cell data.

## Fill handle: copy fill (GRID-A12-F15)

`createFillHandle(api, { fillHandle: { enabled, axis }, getRanges, setValue,
getValue, isCellEditable, onFillStart, onFillEnd })` copies the selected values
to neighbouring cells. It is off by default. The handle sits on the bottom-right
cell of the selection (`getHandleCell()`) and is hidden (`isHandleVisible()`
false) unless exactly one range is selected. Render it with `aria-hidden="true"`
and size it with `--war-grid-fill-handle-size`. Keyboard users get fill commands
instead.

A renderer calls `start()` on pointer down, `move(cell)` while dragging and
`end()` on release. `move` returns the preview outline. With axis `xy` the
dominant direction (the larger distance in cells, ties go to rows) wins, and
`x` or `y` allow only that direction. Dragging back into the source range gives
no preview. A multi-cell source repeats as a pattern, and the preview is clamped
to the last row and column.

`end()` writes through `setValue` in one grid batch and returns `{ source,
target, changes, skipped }`. Cells for which `isCellEditable` is false are
skipped and listed in `skipped`. `undo()` reverts the last fill in one batch.
Release the pointer from the document so a release outside the grid ends the
drag, and call `cancel()` on Escape.

## Cell reference grammar (GRID-A13-F03)

`createReferenceResolver(api, { formulas: { referenceMode, columnLetterMap,
rowAddressing, maxColumns } })` maps A1-style references onto a grid.
`resolveReference(ref)` accepts relative (`A1`), absolute (`$A$1`), mixed
(`A$1`), ranges (`A1:C5`), whole columns (`A:A`), whole rows (`2:2`) and
unions (`A1,C3`), case-insensitively. It returns `{ ok: true, normalized,
ranges }` where each range lists `columnIds` and zero-based `rowIndices`, or
`{ ok: false, error }`. Reversed ranges normalize (`C5:A1` is `A1:C5`).
An out-of-bounds reference gives `#REF!`, malformed text gives `#ERROR!`.

Column letters run A to Z, then AA, AB and on, up to `maxColumns` (default
16384, XFD). `referenceMode` `'visual'` (default) letters visible columns in
order, so hiding a column shifts letters. `'columnId'` letters every column in
definition order, so hiding does not change resolution. `columnLetterMap`
overrides both with explicit letters. `rowAddressing` `'index'` (default)
numbers rows by source position, so sorting and filtering do not change
addresses. `'rowId'` treats row `n` as the row whose id is `"n"`.
`getCellAddress(rowId, columnId)` and `getColumnLetters(columnId)` give the
reverse mapping. Highlighted cells should point `aria-describedby` at a
"referenced by input" text, and letter headers should be named "Column C".
The resolver is a standalone module, not a method of `formulaEngine` or the
grid API.

## Safe expression parser (GRID-A13-F02)

`createFormulaEngine({ formulas: { maxFormulaLength, maxAstDepth } })` returns
`parse(text)`, `validate(text)` and `tokenize(text)`. A hand-written tokenizer
and recursive-descent parser build a plain-data `FormulaAst`. Nothing is run as
JavaScript: the module has no `eval`, `new Function` or string timers (a unit
test checks the source), so it works under `script-src 'self'`.

Grammar, lowest precedence first: comparison (`= <> < > <= >=`), concatenation
`&`, `+ -`, `* /`, `^`, unary `+ -`, postfix `%`, then numbers, strings
(`""` escapes a quote), references (`A1`), ranges (`A1:A3`), calls and
parentheses. Unary minus binds tighter than `^`, so `-2^2` is `(-2)^2`. A
leading `=` is optional. Full-width ASCII operators and digits are normalized
outside string literals. Unicode identifiers are accepted.

`parse` never throws. It returns `{ ok: true, ast }` or `{ ok: false, error }`
with `code` (`#ERROR!` or `#NAME?`), `message` and a character `offset`.
Property access (`.`) is a `#NAME?` error. `validate` also reports unknown
functions and names as `#NAME?`; names are never resolved to JS objects.
Defaults: `maxFormulaLength` 2000 and `maxAstDepth` 32 (at most 200). Longer or
deeper formulas are rejected with a "too long" or "too complex" message, also
for 10,000 nested parentheses. The AST viewer should use `role="tree"` and
announce errors in a polite live region.

## Synchronous cell validator (GRID-A15-F01)

`createCellValidation(api, { columns: [{ id, validators }], getRowId, enabled,
revertOnInvalid, onCellValidationChange })` attaches synchronous validators to
columns. A `ValidatorFn(value, { rowId, field, row })` returns `null` or a
`ValidationError` (`{ key, message }`). `commit(rowId, field, value)` runs the
validators exactly once, stores the value and keeps it even when invalid, unless
`revertOnInvalid` is set, in which case the value is not stored and the commit
returns `committed: false`. A null result clears the cell's errors.

`getCellErrors(rowId, field)` reads the errors, `validateCell` validates the
current value and `revalidate()` re-checks every cell. `setEnabled(false)` clears
all errors. Errors are keyed by row id, so rows scrolled out of view keep them.
`cellValidationChange` carries `{ rowId, field, value, errors }`. A validator
that throws yields the key `validatorException` and is logged to the console.

Renderers use `getCellAria` for `aria-invalid` and `aria-describedby`. Validation
never moves focus.

## Row-level cross-field validators (GRID-A15-F05)

`createRowValidation(api, cellValidation, { rowValidators, getRowId,
onRowValidationChange })` adds validators that receive the whole row. A
`RowValidatorFn(row, { rowId })` returns null, one `RowValidationError`
(`{ key, message, fields? }`) or a list. Row validators run after the cell
validators whenever a cell of the row commits through the cell validation.

Errors with `fields` mark each listed cell (`getCellRowErrors(rowId, field)`).
Errors without `fields` mark only the row. A hidden column never marks a cell,
so its error shows on the row header only. `getRowErrors(rowId)` and
`getInvalidRowCount()` feed summaries, and `rowValidationChange` (the
`onRowValidationChange` callback) fires with `{ rowId, errors }` when a row's
errors change. `getRowAria(rowId)` returns `invalid`, `describedBy` and a
description with the messages and the affected field header names for the row
header's `aria-invalid` and `aria-describedby`. `setRowValidators` and
`setEnabled` re-validate every row.

## Roving focus model with single tab stop (GRID-A11-F09)

`createFocusModel(api, { focusModel, initialFocus, getRowId, idPrefix,
onFocusedCellChange })` derives the tab stop from the logical focus. Pass the
same `getRowId` as the grid. `focusModel` is `'roving-tabindex'` (default) or
`'active-descendant'`.

In roving mode `getTabIndex(rowId, columnId)` is 0 for exactly one cell, the
focused cell or the one `getTabStop()` resolves, and -1 for all others. In
active-descendant mode the container holds focus: `getContainerTabIndex()` is 0,
cells are -1 and `getActiveDescendantId()` returns the id (`getCellId`) for
`aria-activedescendant`.

Call `enter()` when focus enters the grid. It restores the last focused cell
and stores it as the focused cell. If that row or column is gone, the nearest
row or column by position is used. With nothing remembered, `initialFocus`
(`first-cell`, `last-focused`, `selected-row`) decides. `isEmpty()` is true when
no row is visible, so renderers should make the empty message container the
focus target. `onFocusedCellChange({ previous, next })` fires once per change,
including clicks routed through `focusCell`. Renderers expose `role="grid"`,
`aria-rowindex` and `aria-colindex`, and draw a 3px outline on the focused cell.

## Tree data from a flat parent-id source (GRID-A17-F02)

`createTreeData({ treeDataMode: 'parentId', idField, parentIdField,
rootParentValue, orphanHandling, onOrphanRows })` builds the hierarchy from a
flat list. Defaults: `id`, `parentId`, root value `null` (null and undefined).
Ids compare as strings, so `'5'` and `5` match. Input order does not matter,
and children keep input order. Records whose parent equals `rootParentValue`
are roots. Orphans are records that cannot reach a root: missing parent, own
parent, or cycle members (the first one in input order is the orphan). With
`asRoot` (default) an orphan becomes a root, `hide` omits it and its
descendants, `error` omits them and keeps the issues. `onOrphanRows(ids)` and
`getOrphanIds()` report them. The build is linear in the row count. Announce
the orphan count in a polite live region.

## Tree data from nested children (GRID-A17-F01)

`createTreeData({ rowData, treeData, treeDataMode: 'nested', childrenField,
getRowId, defaultExpanded })` flattens records that carry children in a nested
array. `getRows()` returns the visible rows with `id`, `data`, `level`
(`aria-level`, 1 for roots), `hasChildren` and `expanded`. Only rows with a
non-empty children array have a toggle. A null, missing or non-array field means
no children. The source is never mutated.

`expand`, `collapse` and `toggle` take a row id. `setChildrenField` re-parses at
runtime and `setTreeData(false)` lists only root records, flat, with role
`grid` (`getRole()` is `treegrid` otherwise). `getRowId` must be unique across
all levels: a repeated id is skipped (first wins) and a circular reference is
skipped, both reported by `getIssues()` and a development warning. Traversal is
iterative, so very deep trees do not overflow the stack.

## Dependency graph and incremental recalculation (GRID-A13-F05)

`createRecalcEngine({ formulas: { debugFlashRecalc, maxRangeCells },
onRecalculated })` keeps a directed graph of formula dependencies over A1
addresses. `setCell(address, input)` and `setCells(entries)` (one pass for a
paste) store a constant or a formula (a string starting with `=`) and
recalculate only the transitive dependents of the changed cells. Each cell is
evaluated at most once per pass, in topological order, so no formula reads a
stale value. Editing a cell without dependents evaluates nothing.

Ranges such as `SUM(A1:A3)` are expanded into one edge per cell, up to
`maxRangeCells` (default 10000, larger gives `#REF!`), so filling an empty cell
of a range recalculates its dependents. Replacing a formula by a constant
removes its edges. Cycles give `#CYCLE!` for every cell involved.

`getDependents(address, { direct })` and `getPrecedents(address, { direct })`
return row-major address lists (transitive by default).
`recalculate({ full: true })` evaluates every formula. The `recalculated` event
(`on('recalculated', fn)`) carries `{ changedCells, evaluations, full }` where
`changedCells` lists exactly the formula cells recalculated, in topological
order. It is not emitted when nothing was recalculated.
`debugFlashRecalc` (`isFlashEnabled`) is a hint for renderers: flash the
changed cells, and skip animation under `prefers-reduced-motion`. List
precedents and dependents in an accessible panel.

## Series detection (GRID-A12-F16)

The fill handle continues patterns in the source cells instead of copying them.
Set `fillHandle: { seriesDetection, detectors, locale }`. Detection is on by
default. Detectors are tried in the order `number`, `date`, `weekday`, `month`,
`text`, and `detectors` limits them. Detection reads typed values, not display
text. Linear numbers keep decimal precision (`[0.1, 0.2]` continues `0.3`).
Dates (ISO strings or `Date`) continue by day, week or month; monthly series
that start on the 31st clamp to the last day of shorter months without drift.
Weekday and month names follow `locale` and keep the casing of the last source
cell. Text with a numeric suffix (`Item 9`) increments it.

Mixed types or no pattern fall back to copying, and so does a single numeric
cell. Filling up or left runs the series in reverse. `fill:seriesDetected` is
exposed as the `onSeriesDetected` callback (one call per column or row lane) and
`FillEnd.series` lists them. `FillEnd.announcement` is polite live-region text
such as "Filled 12 cells, monthly date series". `setSeriesDetection`,
`setDetectors` and `setLocale` change the options at runtime. Ctrl-held
incrementing of a single cell belongs to GRID-A12-F17.

## Built-in declarative rules (GRID-A15-F02)

`createCellValidation` accepts `columns[].rules`, a list of plain objects built
by hand or with `WarValidators`. Rules run before function validators and all
errors are merged. Empty values (null, undefined, `''`) pass every rule except
`required`.

| Rule        | Parameters                   | Error key   | Template placeholders |
| ----------- | ---------------------------- | ----------- | --------------------- |
| `required`  | `trim` (whitespace is empty) | `required`  | `{field}`             |
| `min`/`max` | `value`                      | `min`/`max` | `{min}` / `{max}`     |
| `minLength` | `value` (characters)         | `minLength` | `{min}`               |
| `maxLength` | `value` (characters)         | `maxLength` | `{max}`               |
| `pattern`   | string or RegExp, `flags`    | `pattern`   | `{field}`             |
| `email`     | none                         | `email`     | `{field}`             |
| `integer`   | none                         | `integer`   | `{field}`             |
| `oneOf`     | `values`, `ignoreCase`       | `oneOf`     | `{values}`            |

Messages resolve in this order: the rule's own `message` (column override), the
grid `validationMessages` by rule key, then the default for the `locale`
(`en`, `de`, `ar`, falling back to `en`). `setLocale(locale)` re-resolves the
stored messages without re-running validators, and `getDirection()` returns
`rtl` or `ltr` for rendering. Messages are plain text. Invalid rule
configuration throws `GridConfigError`.

## Cycle detection with error display (GRID-A13-F06)

`createCycleEngine({ formulas: { cycleErrorValue } })` wraps the recalculation
engine. Cycles are static: they come from the dependency graph, so a cycle that
only appears in an `IF` branch or through range membership (`A5` is
`=SUM(A1:A10)`) is found. Detection is an iterative Tarjan algorithm, so 100,000
nodes cannot overflow the stack. Every cell in a cycle and every downstream
dependent shows `#CYCLE!`.

`findCycles()` returns one path per cyclic component, following precedents and
ending at its start (`A1, C1, B1, A1`). `on('cycleDetected', fn)` receives
`{ path, cells }` once per new cycle after each edit. `getDisplay` uses
`cycleErrorValue` (default `#CYCLE!`), `getCellClass` gives
`war-cell-error-cycle` and `getCellAria` gives `aria-invalid` and a description
with the path. Cycles across sheets are out of scope (the engine has one sheet).

## Row zone: hierarchical row fields (GRID-A18-F02)

`createPivotRows(api, { pivot: { rows, valueFields, rowGroupDisplay,
defaultExpandedDepth, blankLabel }, columns, onPivotRowsChange })` nests the
fields of `pivot.rows` as group levels, in the order given. Fields need
`enableRowGroup` in `columns`, value fields need `enableValue`; otherwise
`GridConfigError` is thrown. `setPivotRows`, `addPivotRow` and
`removePivotRow` change the zone. A repeated field is rejected (`addPivotRow`
warns and returns false, `setPivotRows` throws).

`getPivotRowNodes()` returns the visible group rows with `level`, `setSize`,
`posInSet`, `expanded`, `count` and the aggregate `values` of all descendant
rows. `defaultExpandedDepth` (default 1) applies on first read and after the
fields change. `expandAllPivotRows()` and `collapseAllPivotRows()` act on every
group. Null, undefined and empty values group under `blankLabel`
(`(blank)`). `getPivotRowColumns()` follows `rowGroupDisplay`: one tree column
(`singleColumn`) or one column per level (`multipleColumns`).
`onPivotRowsChange({ previous, rows })` fires once per change.

Render a `role="treegrid"` with `aria-level`, `aria-expanded`, `aria-setsize`
and `aria-posinset` on group rows. `handleKey(key, rowKey)` implements
ArrowRight (expand, then first child), ArrowLeft (collapse, then parent) and
Enter (toggle) and returns the key to focus.

## Pivot mode toggle (GRID-A18-F01)

`createPivotMode(api, { pivot: { enabled, rowFields, valueFields, pivotFields,
emptyZones }, columns, onPivotModeChange, beforeToggle })` adds an opt-in pivot
mode. It only reads the grid, so source rows, sort, scroll and column
definitions are untouched and `setPivotEnabled(false)` returns to the exact flat
view. `isPivotEnabled()` reads the state.

`getPivotRows()` returns one summary row per distinct row-field combination
(`key`, `label`, `count`, `values`) while the mode is on, and an empty list
otherwise. Value fields aggregate with `sum` unless `aggregate` is set. With all
zones empty the result is one grand-total row, or no rows with
`emptyZones: 'empty'`. An empty dataset gives no rows, which a renderer reports
through the no-data overlay.

`onPivotModeChange({ previous, enabled })` fires once per change and never for a
no-op call. Zone configuration survives toggles. Columns are assigned to zones
only when `enableRowGroup`, `enableValue` or `enablePivot` is true on the
column entry in `columns` (all default to false), otherwise `GridConfigError`
is thrown. `beforeToggle` lets a host commit or cancel an open editor first.
`getAnnouncement()` returns text such as "Pivot mode on, 6 summary rows" for a
polite live region. Render the toggle as a `role="switch"` with `aria-checked`
and keep focus on it.
## Tree column with indentation and toggle icons (GRID-A17-F03)

`createTreeColumn(treeData, { treeColumn, columns, treeIndent, treeIcons,
showTreeLines, leafIndentPlaceholder, treeCellRenderer, direction })` designates
one column of a `createTreeData` tree as the tree column. Indent is
`(level - 1) * treeIndent` pixels (default 20), written as
`padding-inline-start`, so RTL mirrors it. `treeIcons` is `'chevron'`,
`'plus-minus'`, `'triangle'` or `{ expanded, collapsed, leaf? }`. Icons swap with
the expanded state, flip in RTL and are `aria-hidden`. Leaf rows reserve the
toggle width (`leafIndentPlaceholder`, default true) so text aligns with siblings.

`showTreeLines` adds guides: a through line for ancestors with later siblings, a
tee for a row with later siblings and an elbow for the last child.
`getCellModel(rowId)` exposes `level`, `indent`, `guides` and `icon`.
`treeCellRenderer(params, container)` receives `level`, `expanded`,
`hasChildren`, `indent`, `data` and `text`. A throw falls back to the default.
`setTreeColumn` moves the tree to another column, and a hidden tree column falls
back to the first visible one (`setHiddenColumns`). The text truncates with an
ellipsis next to the indent. Set `aria-expanded` from `getAriaExpanded(rowId)` on
the row. The toggle is not a tab stop: operate it with `toggle(rowId)` from row
keyboard commands.

## Accessible error indicators (GRID-A15-F03)

`createErrorIndicators(validation, { validationIndicator, errorTemplate,
showErrorOn, onChange })` derives the visual state of invalid cells from a
`createCellValidation` controller. `getIndicator(rowId, field)` returns
`invalid`, `className` (`war-cell--invalid`), `border`, `icon`, `corner`,
`describedBy`, `tooltipId`, `message`, `messages`, `visible` and
`announcement` ("Invalid: Price must be greater than 0"). The style is
`border`, `icon`, `corner` or `all` (default), so the cue never relies on color.
Render the icon with `aria-hidden="true"`. `cellClassRules.invalid` mirrors
`isInvalid`.

The popover is a `role="tooltip"` element. `showErrorOn` is `focus` (default),
`hover` or `always`. Link it with `aria-describedby` only while
`describedBy` is set, and do not use a live region. Forward focus and pointer
changes to `setFocusedCell` and `setHoveredCell`. Escape calls `dismiss()`,
which hides the popover and leaves focus alone. The popover stays hidden
until focus moves or the cell is validated again. Several errors give a
`messages` list, and `errorTemplate` replaces the text. Style with
`--war-grid-invalid-color` (default `#b00020`, over 3:1 on white) and use
system colors under `forced-colors: active`. Renderers should place the popover
with flip and shift so it never covers the focused cell, and cap its width.

## Locale selection and built-in catalog (GRID-A24-F01)

`createGridLocale({ locale, rawKeys, onLocaleChanged, onWarning })` resolves
every built-in string through `t(key, params)`. `gridEnglishCatalog` is
bundled, so English always resolves. `registerLocale(tag, catalog)` adds a
catalog before or after the locale is set. Lookup order is the exact tag, the
language, English, then the key itself. Keys are dotted, such as `pager.next`,
and placeholders look like `{page}`.

`setLocale(tag)` normalizes casing (`DE-de` becomes `de-DE`) and fires
`localeChanged` once with `{ previous, next }`. An invalid tag falls back to
`en` with one warning. `bindRoot(element)` keeps the `lang` attribute of the
grid root in sync so screen readers use the right pronunciation. ARIA labels
use the same catalog. `setRawKeys(true)` shows keys for translators.

## Catalog fallback chain (GRID-A24-F02)

Lookup walks `getResolvedLocaleChain()`: the exact tag, then the tag with
subtags removed one at a time (`zh-Hant-TW`, `zh-Hant`, `zh`), then each of
`fallbackLocales` expanded the same way, then `en`. The list is
de-duplicated. A key whose value is an empty string is an intentional value.

`onMissingTranslation({ key, locale, chain })` runs at most once per key and
locale when a key is found nowhere, or only in the implicit English fallback.
With `strictTranslations` such keys render as `⟦key⟧`; strict mode never
throws and hook errors are logged. `getStringLang(key)` returns the tag of the
catalog when its language differs from the active one, for a `lang` attribute
on that element.

## Expandable row detail template (GRID-A17-F11)

`createRowDetail(api, { detailRowRenderer, detailRowTemplate,
isRowDetailExpandable, expandDetailOnRowClick, singleDetailExpanded,
keepDetailAlive, rowLabel, onDetailToggle })` adds a full-width detail per row.
The renderer receives `{ row, rowId, api, container }` and may return
`{ destroy }`. `detailRowTemplate(row)` returns literal text, written with
`textContent`. The renderer wins when both are set.

`expandDetail`, `collapseDetail` and `toggleDetail` take a row ID and return
true when the state changed. An unknown row throws `GridConfigError`. With
`singleDetailExpanded` an expansion closes the others. A row for which
`isRowDetailExpandable` returns false never opens. `onDetailToggle` receives
`{ rowId, expanded }`. `getDetailElement(rowId)` creates the `role="region"`
element lazily, labelled "<row label> details". It is destroyed on collapse
unless `keepDetailAlive` is true. Removing a row closes its detail.

`handleRowClick(rowId, target, rowElement)` toggles when
`expandDetailOnRowClick` is on and ignores links, buttons, inputs and clicks
inside the detail. Renderers draw the detail as one cell spanning every column,
pinned regions included, so horizontal scrolling keeps it aligned. Toggle
buttons use `getToggleAria` for `aria-expanded` and `aria-controls`.

## Default theme from shared tokens (GRID-A25-F01)

`applyGridTheme(host, { theme?, fallbackTokens? })` marks a host with
`data-war-grid` and installs the grid stylesheet (through `createGridCspStyles`,
so strict CSP setups work). It returns a function that removes everything.
Without `theme` the grid inherits the surrounding WarUI theme and renders in the
default light theme. `theme` sets `data-war-theme` on the host.

Every visual value is a `--war-grid-*` token whose default is a `var(--war-*)`
reference (`gridTokens`), for example `--war-grid-focus-ring` is
`var(--war-color-focus-ring)`, the same focus token as WarUI buttons. The
stylesheet from `gridThemeCss()` contains no color literals (a unit test checks
this). `fallbackTokens: true` adds `gridFallbackCss()`, light values of the
global tokens at zero specificity, for pages without the theme stylesheet. It
is the only place with literals, and any real token definition wins over it.
Include the token stylesheet before the first paint to avoid a flash of
unstyled content. Custom properties of an unrelated page do not collide because
every name starts with `--war-`.

`getComputedTokens(host)` returns a map of each grid token name to its resolved
value (an empty string when unset). Focus uses a 2px outline with the focus-ring
color.

## Accessible name, description and caption (GRID-A23-F02)

`createGridNaming(root, { ariaLabel, ariaLabelledBy, ariaDescribedBy, caption,
captionVisible, devWarnings })` names a grid root. Precedence follows accname:
`ariaLabelledBy` (ids that exist), then `ariaLabel`, then `caption`. A missing
id is skipped. `getAccessibleName()` and `getStrategy()` report the result and
`update(patch)` changes options at runtime.

The caption is a sibling element before the root (outside the grid role), written
with `textContent`. With `captionVisible: false` it is visually hidden but stays
in the accessibility tree. `ariaDescribedBy` ids are linked when they exist.
With `devWarnings` (default: development mode) an unnamed grid warns once per
instance through `onWarning` or `console.warn`.

## Client-side pagination (GRID-A19-F01)

`createPagination(api, { pagination, paginationPageSize, paginationPosition,
pageIndex, onPageChange })` splits a loaded dataset into pages. It is off by
default, the page size defaults to 25 and the position to `bottom` (`top`,
`bottom` or `both`). It drives the pipeline `pageSize` and `pageIndex` and keeps
filter and grouping. With pagination off every row is returned.

`getPageIndex()` is zero-based and always clamped to the existing pages, so a
dataset that shrinks moves the user to the new last page. `setPageIndex`,
`first`, `previous`, `next`, `last`, `setPageSize` and `setPagination` change
the state. `onPageChange({ pageIndex, pageSize, pageCount })` fires on changes.

`getPager()` returns `rangeLabel` (`Rows 1–25 of 500`), `pageLabel`
(`Page 1 of 20`, or `Page 0 of 0` when empty) and `canFirst`, `canPrevious`,
`canNext`, `canLast`. A page size above the row count gives one page. Render the
pager as a `nav` named "Pagination" with buttons labelled "First page",
"Previous page", "Next page" and "Last page", and use `aria-disabled` for
unavailable buttons.

## ARIA grid role structure (GRID-A23-F01)

`createAccessibleGrid(api, { label, accessibilityPattern, rowHeaderField,
headerVisible, a11yStructureValidated })` renders `role=grid` (or `treegrid`)
owning `rowgroup` > `row` > `columnheader`, `rowheader` and `gridcell`, with no
wrapper in the ownership chain. Cells of the `rowHeaderField` column (default
none) get `role=rowheader`; an unknown column throws `GridConfigError`.

`getAccessibilityTree()` returns the role tree as plain data. `render(container)`
builds the DOM and validates it, and `validate(root)` returns `{ valid, errors }`
through `a11yStructureValidated`. The header row is always rendered, also with
zero rows. With `headerVisible: false` it is visually hidden but stays
accessible.

## Programmatic pagination API (GRID-A19-F05)

The `createPagination` controller exposes `getState()`, `goToPage(n)`,
`next()`, `previous()` and `setPageSize(n)`. Page indexes are zero-based.
`getState()` returns a frozen `{ enabled, pageIndex, pageSize, totalRows,
totalPages }`. `goToPage` clamps out-of-range values. Pass `'ui'` as the
second argument of `goToPage` or `setPageSize` from built-in pager controls
(default `'api'`). `onPaginationStateChange({ previous, next, source })`
fires once per actual change, after the state commit, and never for calls
that leave the state unchanged. Calls work before readiness and while
pagination is disabled. Announce changes from `getPager().pageLabel` the
same way for both sources.

## Page size selector (GRID-A19-F02)

`createPagination` also accepts `paginationPageSizeOptions` (default 10, 25, 50,
100), `paginationPageSizeSelector` (default true), `preserveAnchorRow` (default
true) and `onPageSizeChange({ previousSize, pageSize, pageIndex })`. Options
keep the given order. Non-positive or non-integer entries are dropped with a
warning. An initial `paginationPageSize` missing from the list is inserted and
the list is sorted. A single option hides the selector
(`isPageSizeSelectorVisible()`).

`setPageSize(size)` fires the event once. With anchor preservation the new page
contains the row that was first on screen. Without it the grid returns to page

1. `getPager()` adds `pageSizeOptions`, `pageSizeSelectorVisible` and
   `pageSizeLabel`. Render a native select labelled "Rows per page" and announce
   `getPageSizeAnnouncement()` in a polite live region.

## Runtime theme switching (GRID-A25-F02)

`createThemeSwitch(host, { theme, onThemeChange })` switches between the
`light` and `dark` themes. A switch only changes the `data-war-theme`
attribute, so token values change while row DOM nodes, scroll, selection and
open editors stay untouched. `setTheme('dark')` sets the explicit theme and
`setTheme(undefined)` clears it.

Precedence: the explicit option or `setTheme` value wins, then the nearest
ancestor `data-war-theme`, then `light`. Ancestor attribute changes are
observed, so every descendant grid follows. `getTheme()` and `getSource()`
report the effective theme and its origin. `themechange` fires once per
effective change with `{ previous, next }`, through `onThemeChange` and as a
DOM event on the host. `gridThemePaletteCss()` defines the token values per
`[data-war-theme]` scope, and both palettes meet WCAG AA contrast (a unit test
checks the pairs). Skip theme transitions under `prefers-reduced-motion`.

## Currency formatting (GRID-A24-F06)

`createCurrencyFormatting({ columns, locale, currencyDisplay, currencySign })`
formats amounts with `Intl.NumberFormat`. A column has a fixed `currency` or a
`currencyField` read from the row (fixed code wins). Minor-unit digits follow
ISO 4217 (JPY 0, BHD 3) unless `minimumFractionDigits` or
`maximumFractionDigits` is set. `currencyDisplay` is `symbol`, `narrowSymbol`,
`code` or `name`; `currencySign: 'accounting'` uses parentheses where the
locale supports them. An invalid or missing code renders the raw number and
warns once. `total(columnId, rows)` groups sums by code and never mixes
currencies. Sums use floats; for exact money keep minor units or decimal
strings. `renderCell` sets `aria-label` to the name form, such as "12.00 euros".

## Locale-aware number formatting (GRID-A24-F05)

`createNumberFormatting({ columns, locale, nullAs, nanText, infinityText })`
formats numeric cells with `Intl.NumberFormat`. Each column may set `locale`
(overriding the grid `locale`, default `en-US`) and `numberFormat`
(`Intl.NumberFormatOptions`: grouping, fraction digits, percent, compact,
scientific, engineering, unit). Formatters are cached per locale and option
set. Formatting is display only: `compare` and `sort` use raw values, with
null, NaN and non-numeric values last. `getDisplay(columnId, value)` returns
`text`, `label` and `description`. Null shows `nullAs`, NaN and ±Infinity
show configurable tokens. BigInt and integer strings beyond the safe range
are formatted exactly, and -0 keeps the Intl output. `renderCell` aligns to
the end side, writes `textContent`, sets `aria-label` to the formatted text
and, for compact notation, `aria-description` to the full value.

## High-contrast theme and forced colors (GRID-A25-F03)

Set `data-war-theme="high-contrast"` (for example through `applyGridTheme(host,
{ theme: 'high-contrast' })`) and add `gridHighContrastCss()` to your styles.
`gridHighContrastPalette` holds the token values: white on black text (21:1),
yellow focus and primary colors, and a light red danger color, all at least
7:1 for text and 4.5:1 for borders and focus rings. `--war-border-width-strong`
and `--war-grid-selection-outline-width` are 3px, and focus outlines are 3px.

No state relies on color alone. Selected rows get a thick outline and a check
glyph (render it `aria-hidden`), error cells get a dashed border plus an icon
with an accessible name and keep `aria-invalid`, and sorted headers are
underlined next to their arrow. `gridForcedColorsMap` lists each state, its
indicator and system color. `gridForcedColorsCss()` wraps the system color
rules in `@media (forced-colors: active)`: focus and selection use `Highlight`,
borders `CanvasText`, errors `LinkText`, and icons render in `currentColor`.
Pass `{ emulate: true }` to get the same rules without the media query for
demos. Custom renderers should not set inline background colors or hard-coded
SVG fills, since forced colors override them and can hide the state.
## Full-dataset aria-rowcount and aria-colcount (GRID-A23-F05)

`createAriaCounts(api, { totalRowCount, rowCountUnknown,
ariaRowCountIncludesHeaders, headerRowLevels, footerRows, detailRows,
onRowCountChange })` derives the counts for the grid root. `getAriaRowCount()`
is the data rows plus header levels (default 1, when
`ariaRowCountIncludesHeaders` is true), footer rows and detail rows. Data rows
are `totalRowCount`, such as a server total, or else the filtered row count of
the grid. With `rowCountUnknown` the value is -1, and setting
`setTotalRowCount` later makes it known. `getAriaColCount()` is the number of
visible leaf columns. A filter that removes every row leaves the header rows.

`applyTo(root)` writes both attributes and keeps them current after every
grid commit, and `refresh()` covers changes the grid cannot see, such as a
column toggle. `onRowCountChange({ previous, next, colCount })` fires once per
change. Announce the position as "row 5 of 10,000" using the data row count.

## Density modes (GRID-A25-F05)

`createGridDensity(host, { density, onDensityChange })` applies `compact`,
`normal` (default) or `comfortable` by setting `data-war-density` and the
tokens `--war-grid-row-height`, `--war-grid-header-height`,
`--war-grid-cell-padding-inline` and `--war-grid-control-size` on the host.
`gridDensityTokens` lists the values: row heights 28, 36 and 48px, header
heights 32, 40 and 52px, and control sizes 24, 32 and 44px (WCAG 2.5.8 minimum
in compact, 44px in comfortable). Density never touches `data-war-theme`.

`setDensity` fires `onDensityChange({ previous, next })` and a bubbling-free
`densitychange` DOM event once per change. `anchorScrollTop(scrollTop, oldH,
newH)` maps the scroll offset so the first visible row and its fractional
offset stay put. Renderers should recompute the virtual spacer height from the
new row height, then apply the anchored offset. Rows with custom heights keep
their own height and auto-height rows re-measure. Focus is keyed by cell, so a
density change never moves it.

## Locale-aware number parsing (GRID-A24-F07)

`parseNumber(text, locale, { type, currency, strict, messages })` reads user
input with the decimal and group separators from
`Intl.NumberFormat.formatToParts`. It returns `{ ok: true, value }` or
`{ ok: false, code, message }`. Native digits (Arabic-Indic, Devanagari and
others), the Unicode minus, a leading plus and space-like group separators
(including NBSP and narrow NBSP) are accepted. `currency` and `percent` types
strip their symbols (percent input returns a ratio); a `number` column rejects
them with `unexpected-symbol`.

Ambiguous input is rejected, never guessed: `1.23` under de-DE (bad group
width) or `1.234` under fr-FR. Lenient mode accepts a single foreign separator
as decimal when it is not ambiguous. `strict` rejects any separator from
another locale (`mixed-separators`). `createNumberValueParser` builds a
`column.valueParser` (`strictParsing` is an alias of `strict`), and
`numberParseAria(result, errorId)` returns the `aria-invalid` and
`aria-describedby` values for an editor.