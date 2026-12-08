# GRID-A20-F16 Export lifecycle and cancellation

Events: `exportStart` (mutable `options`, `preventDefault()`, `waitUntil(promise)`), `exportProgress` `{ processedRows, totalRows, percent }` (every 5 percent), `exportComplete` `{ format, scope, rowCount, durationMs, warnings }`, `exportError` `{ reason: aborted | cancelled | failed }`. `options.signal` aborts and rejects with `AbortError`; `preventDefault()` rejects with `ExportCancelledError`. Errors thrown by handlers become `exportError`. The generic `runExport` pipeline also serves `print`.
