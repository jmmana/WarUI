# Disk-paged column storage (GRID-A01-F29)

`openColumnStore` keeps a table as typed column pages. Cold pages live in the
origin private file system (OPFS), in memory, or behind an injected native
file-store bridge. A bounded cache keeps recently read pages in memory.

```ts
const store = await openColumnStore({
  name: 'transactions',
  backend: 'auto',
  columns: [
    { id: 'id', type: 'i32' },
    { id: 'amount', type: 'f64' },
    { id: 'category', type: 'text' },
  ],
  pageRows: 500,
  maxResidentBytes: 64 * 1024,
  onStorageError: (error) => console.warn(error.code),
});
store.append(rows);
await store.commit();
const window = await store.readRows(10_000, 50);
```

## API

| Name | Description |
| --- | --- |
| `openColumnStore(options)` | Opens the newest valid committed manifest under `name`, or an empty store built from `columns`. |
| `backend` | `'auto'` (default): OPFS when available, otherwise memory plus one `persistence-unavailable` report. Or `memoryBackend()`, `await opfsBackend()`, `fileStoreBridge(bridge)`. |
| `pageRows` | Rows per page (default 1024). Fixed by the first commit. |
| `maxResidentBytes` | Budget for cached page bytes. `setMaxResidentBytes()` changes it and evicts at once. |
| `keepVersions` | Committed manifests kept on disk (default 2). Older manifests and unreferenced pages are removed after a commit. |
| `onStorageError` | Receives every `ColumnStoreError`: `quota`, `write-failed`, `read-failed`, `corrupt-page`, `corrupt-manifest`, `persistence-unavailable`. |
| `append(rows)` / `commit()` | `append` validates and buffers rows; `commit` writes the pages and then the manifest and resolves the new version. |
| `readRows(start, count, { signal })` | Committed rows, loaded page by page. |
| `getStorageStats()` | Backend, persistence, committed version, rows, pages, resident bytes and pages, pending rows, loads, evictions, uncached reads, writes and failed writes. |
| `columnStoreSource(store)` | A `RemoteSource` for `createGrid({ rowModel: 'remote' })`. |

## Commit protocol

1. Every new page is written to its own immutable file
   (`<name>/pages/c<column>-p<page>-v<version>.bin`).
2. Only when all page writes succeed is `<name>/manifest-<version>.json`
   written. The manifest is the commit point.
3. A failed write never writes the manifest. The store reports the error,
   keeps the pending rows for a retry and still serves the previous version.
   Reopening reads the newest manifest that parses; a garbled newest manifest
   is reported as `corrupt-manifest` and skipped.

Each manifest entry records the page byte length and an FNV-1a checksum. A
page that does not match is reported as `corrupt-page`.

## Cache budget

Pages are cached least-recently-used. Before a loaded page is cached, older
pages are evicted until it fits, so resident bytes never exceed the budget. A
read that spans more bytes than the budget copies values page by page. A page
larger than the whole budget is served without being cached
(`uncachedReads`).

## Accessibility

The demo announces loading and results in a polite status region, sets
`aria-busy` on the grid while a page loads, and keeps the current cell (row and
column) when its page reloads. DOM focus moves back only if it was in the grid.

## Limitations

- Column types are `f64`, `i32` and `text`. Nulls use a validity bitmap.
- Rows can only be appended; there is no in-place update.
- `memoryBackend()` is not persistent; it exists for tests, fallbacks and
  short sessions.
- OPFS writes need `createWritable()`. Where it is missing the write fails
  with `write-failed` and the host can switch to another backend.
