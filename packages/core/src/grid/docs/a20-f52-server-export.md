# GRID-A20-F52 Server-side export with document merging

Sends the visible view to a server endpoint that builds the file, optionally merging it into an existing document.

## API

`grid.getExportState({ mode, filter, maxRows })` returns `{ version: 1, columns, sort, groupBy, filter?, mode, rows?, rowCount }`: visible columns in order, the sort model, grouping, the app's own `filter` passed through, and either the visible rows (`mode: 'rows'`, default, capped by `maxRows`, default 100,000) or only the description (`mode: 'query'`, the server re-runs the query).

`grid.exportOnServer({ url, format, merge, headers, mode, filter, fileName, signal, fetch, deliver })` POSTs `{ format, state, merge }` as JSON, then hands the response body to `deliver` (default: a browser download named from `Content-Disposition`). `merge` is forwarded unchanged: the server decides what it means (append to a PDF, add a sheet). Non-2xx answers and network errors reject with `ServerExportError` (with `status`) and emit `serverExportEnd` with `ok: false`; the grid is untouched. `serverExportStart` and `serverExportEnd` bracket every call. The grid only talks to the URL you pass. WarGrid has no filter model getter yet, so pass your filter description as `filter`.
