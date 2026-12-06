# GRID-A20-F23 Export adapter registry

`registerExportAdapter(adapter, { replace? })`, `unregisterExportAdapter(id)`, `getExportAdapters()`. `csv`, `json` and `xlsx` are registered entries; `grid.runExport({ format })` resolves the format in the registry, so custom adapters work with every output target and event of F15 and F16. An unknown format rejects with `exportError` (reason `failed`). A duplicate id throws unless `{ replace: true }`. While a built-in entry is not replaced, the grid writes it with its native writer (output unchanged, `exportData` unchanged); a replaced built-in goes through the adapter path. `exportData` always uses the native writers.

## ExportAdapter
`{ id, label, extension, mimeType, binary, capabilities?, begin(ctx) => state, writeRows(state, rows, ctx), end(state, ctx) => string | Uint8Array }`. Every method may be async. A binary adapter is rejected with output `string`. Throwing in any method aborts with `exportError`. `options.mimeType` still overrides the adapter MIME type.

## Normalized model (`ExportAdapterContext`)
`columns` (`id`, `label`, `type` from `exportType` or inferred from the first non-empty raw value, `width`, `numberFormat`, `align` `end` for numbers and dates), `header` (`ExportHeaderMatrix`, undefined with `includeHeader: false`), `direction`, `locale`, `title` (option `title`), `fileName`, `rowCount`, `options` (the raw options, e.g. `options.pdf`), `format`, `signal`, `warn(code, columnId?)`. Rows arrive in batches of up to 500 as `{ kind: leaf|group|subtotal|total, level, rowId?, values, text }`: `values` follow `valueMode` (aggregates for totals, the label in the first cell of group, subtotal and total rows), `text` is display text (locale or formatter applied, HTML stripped, `''` when empty). Adapters never see row objects or grid internals.

## Capability negotiation
`capabilities`: `groupedHeaders`, `totals`, `formulas`, `streaming`, `sanitizeFormulas`. Unsupported options add warnings and degrade: `unsupported-header-groups` (headers flattened), `unsupported-totals` (group totals and grand total omitted), `unsupported-formulas` (`xlsx.totalsAsFormulas`, `allowFormulaColumns`; ignored), `unsupported-streaming` (`onChunk`; the finished file is still chunked by the `callback` output). With `sanitizeFormulas: true`, strings in values, text and header labels pass through the formula guard first.

## Contract and sample
`runExportAdapterContract(adapter)` returns one `{ name, ok, error? }` per check (metadata, flat rows with and without header, empty set, group rows, batch independence, determinism). `createMarkdownExportAdapter()` writes a GitHub-flavoured Markdown table.

Limits: the registry is module-wide (shared by every grid); the built-in `xlsx` entry cannot be driven through the generic pipeline; rows are materialized before `writeRows`, so `streaming` is a declaration, not lower memory use.
