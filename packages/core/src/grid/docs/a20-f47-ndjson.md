# GRID-A20-F47 NDJSON import and export

Newline-delimited JSON (one object per line) for logs, queues and pipelines.

## API

- `importNdjson(text | ArrayBuffer | Uint8Array | ReadableStream | AsyncIterable, { onInvalid?, onError?, signal? })` returns `{ table, errors, lineCount }`. `table` is the parser-neutral `ImportTable`; columns are the union of the keys seen, missing values are `null`, nested values become JSON text, `__proto__`, `constructor` and `prototype` keys are ignored. Streams are read incrementally and may split lines or multi-byte characters anywhere.
- `parseNdjson(text, options)` is the synchronous variant.
- Invalid lines (bad JSON, or not an object) are reported as `{ line, message }` with 1-based line numbers and skipped (`onInvalid: 'skip'`, default) or throw `NdjsonImportError` (`'fail'`). Blank lines are ignored.
- The import registry also knows `ndjson` (`.ndjson`, `.jsonl`, `application/x-ndjson`, detected by content); there invalid lines fail with the line number.
- `exportNdjson(grid, options)` is `grid.runExport({ format: 'jsonl', output: 'string' })`: one object per line using the export column settings (`exportable`, `exportValueGetter`, `valueMode`), with lifecycle events and output targets.

## Accessibility

List the errors in a `role="log"` or alert region and announce the loaded and skipped counts (the demo does).
