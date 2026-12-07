# GRID-A20-F25: Streaming export and import for large datasets

Exports of millions of rows pull pages from a data source and write chunks as
they go; large imports are read, decoded, validated and committed in batches.
Memory stays bounded by the chunk (or batch) size, not by the row count.

## Pipeline architecture

```
data source page ──► value loop (this thread, time-sliced) ──► chunk encoder ──► sink
 (local snapshot,      getCellValue, valueGetter,               (this thread or   (file handle,
  remoteSource,        formatters, formula guard                 the worker)       WritableStream,
  or dataSource)                                                                    onChunk, Blob parts)
```

- One page is being prepared and written while the next one is fetched
  (prefetch depth 1). The value loop runs in the calling thread because value
  getters and formatters are functions; it yields to the event loop after
  `timeSliceMs` (default 12 ms) with `scheduler.yield()` or a macrotask.
- Encoders turn prepared rows into bytes: CSV quoting (the same `csvQuoter` as
  `createCsvExport`), JSON Lines (`JSON.stringify` per row, the same row mapper
  as the JSON export) or XLSX `<row>` XML wrapped in a streamed ZIP entry.
- With `useWorker: true` the encoder runs in a module worker created by
  `createWorker` (export option) or `createExportWorker` (grid option). Without a
  factory the export warns `worker-unavailable` and encodes in this thread.

```ts
// stream-export.worker.ts, bundled by the app (works under a strict CSP: no blob: URLs)
import { startStreamWorker } from '@warlockcode/warui-core';
startStreamWorker(self as never);

const grid = createGrid({
  rows, columns,
  createExportWorker: () =>
    new Worker(new URL('./stream-export.worker.ts', import.meta.url), { type: 'module' }),
});
await grid.runExport({ format: 'csv', stream: true, chunkSize: 1000, useWorker: true });
```

## Export API

`grid.runExport(options)` with `stream: true` (formats `csv`, `jsonl`, `xlsx`), or
`runStreamingExport(host, options)` without a grid.

| Option | Default | Meaning |
| --- | --- | --- |
| `stream` | `false` | Use the streaming pipeline. |
| `chunkSize` | `1000` | Rows per page and per encoded chunk (1 to 100,000). |
| `useWorker` / `createWorker` | `false` | Encode in a worker. |
| `fileHandle` | | `FileSystemFileHandle` (or anything with `createWritable()`): bytes go straight to disk. |
| `writable` | | Any `WritableStream<Uint8Array>`. |
| `output` | `download` | Without a file handle or writable stream: `callback` (`onChunk(bytes, { index, last })`), `blob`, `download`, or `string` (CSV and JSON Lines; buffers the whole text, warning `stream-buffered-output`). |
| `dataSource` | local rows or `remoteSource` | Export paging contract, see below. |
| `retry` | `{ retries: 2, delayMs: 250, factor: 2, maxDelayMs: 5000 }` | Retry policy per page. |
| `partialOnError` | `false` | After the last retry, close the file with the rows written so far. |
| `timeSliceMs` | `12` | Longest synchronous slice of the value loop. |
| `signal` | | Cancels the export. |

The result extends `ExportResult` with `partial`, `truncated`, `error` and
`stats` (`chunks`, `bytesWritten`, `peakBufferedRows`, `peakChunkBytes`,
`longestSliceMs`, `worker`, `consistency`, `fetches`, `retries`).

Events: `exportStart` (cancelable, as for buffered exports), `exportProgress` after
every chunk with `processedRows`, `totalRows`, `percent`, `etaMs`,
`bytesWritten`, `streaming: true`, then `exportComplete` or `exportError`
(`reason: 'aborted' | 'cancelled' | 'failed'`).

### Data source paging contract for export

```ts
interface ExportDataSource<TRow> {
  fetchRows(request: {
    startIndex: number; endIndex: number;  // endIndex = startIndex + chunkSize
    signal: AbortSignal;                    // aborted on cancel or failure
    cursor?: unknown;                       // nextCursor of the previous page
    snapshot?: unknown;                     // token from openSnapshot
    attempt: number;                        // 0, then 1, 2... on retries
  }): { rows: TRow[]; totalCount?: number; isLastBlock?: boolean; nextCursor?: unknown }
     | Promise<...>;
  openSnapshot?(signal: AbortSignal): unknown;
  closeSnapshot?(snapshot: unknown): void | Promise<void>;   // always called
}
```

It has the same shape as `RemoteSource.fetchWindow`, so grids with
`rowModel: 'remote'` export through their `remoteSource` without extra code.
The export ends on `isLastBlock`, an empty page, or when `totalCount` is reached.

### Consistency when data changes during an export

| `stats.consistency` | When | Guarantee |
| --- | --- | --- |
| `snapshot` | Local rows (the row array is captured at start) or a source with `openSnapshot` | Every row of the snapshot exactly once. |
| `cursor` | The source returns `nextCursor` | As stable as the server's cursor (keyset paging): inserts and deletes do not shift pages. |
| `offset` | Index paging only | Rows inserted or deleted during the export can be skipped or repeated; warning `stream-offset-paging`. |

### Failures, retries and partial results

A failed page is retried per `retry` with exponential back-off; the delay is
cancelled with the export. After the last retry the export rejects with
`StreamExportError` (`rowsWritten`, `cause`) and the sink is aborted (a file
stream is not committed). With `partialOnError: true` it resolves instead with
`partial: true`, warning `partial-result` and a complete, valid file (CSV and
JSON Lines up to the last written row; XLSX with its closing XML, styles and ZIP
directory).

### Cancellation

Aborting `signal` aborts the in-flight `fetchRows` request, stops before the
next page (at most the page in flight and one prefetched page were requested),
aborts the file stream or drops the Blob parts, terminates the worker and calls
`closeSnapshot`. The promise rejects with an `AbortError`.

## Memory bounds and how to measure them

- Source rows held at once: at most `2 x chunkSize` (current and prefetched
  page), reported as `stats.peakBufferedRows`.
- Encoded bytes waiting for the sink: one chunk, `stats.peakChunkBytes`.
- Encoder state: O(1) (CSV row counter; XLSX running CRC-32, offsets and four
  directory entries). XLSX cells use inline strings, so there is no shared
  string table to grow.
- Sinks: a file handle or `WritableStream` keeps nothing. Without them chunks are
  assembled into a `Blob` from per-chunk parts (warning `stream-blob-assembly`;
  browsers may page Blob data out of the JS heap, but the whole file exists once).
  `output: 'string'` buffers the full text.

Measure: read `stats.peakBufferedRows` and `stats.peakChunkBytes` from the
result; in Chromium compare `performance.memory.usedJSHeapSize` before and after
(the live example shows it as "Heap"). These are measurements of a run, not
benchmarks; no throughput figures are claimed.

## Main-thread budget

The pipeline's own synchronous work in the calling thread is split into slices
of at most `timeSliceMs` plus the cost of one row; `stats.longestSliceMs` reports
the longest slice it measured. With `useWorker`, CSV quoting, JSON
serialization, XML, UTF-8 encoding and CRC-32 run in the worker. Work done by the
app's own value getters is part of the slice; a getter that takes more than
50 ms per row will still block.

## Worker messaging protocol

Every request is answered once, in order, with the same `job` and `seq`; byte
buffers are transferred, not copied.

| Request | Answer |
| --- | --- |
| `encode-begin { job, spec }` | `bytes { seq: 0 }` (BOM, or the fixed XLSX parts and the sheet header) |
| `encode-rows { job, seq, rows }` | `bytes { seq }` |
| `encode-end { job, seq, final }` | `bytes { seq }` (CSV trailing line break; XLSX sheet end, styles, ZIP directory); the job is released |
| `decode-begin { job, spec }` | `records { seq: 0 }` |
| `decode-bytes { job, seq, bytes }` | `records { seq, records, delimiter }` |
| `decode-end { job, seq }` | `records { seq }`; the job is released |
| `release { job }` | none; drops the job (cancellation) |
| any failure | `error { job, seq, message }`; the job is released |

## Streaming import

`grid.importStream(input, options)` (or `streamImport(input, host, options)`)
accepts a `Blob`/`File`, a `ReadableStream<Uint8Array>`, a string or a buffer.

| Option | Default | Meaning |
| --- | --- | --- |
| `format` | from the file name or type, else `csv` | `csv` or `jsonl`. |
| `delimiter` | `auto` | CSV delimiter; auto-detection reads the first 64 KiB. |
| `hasHeader` | `true` | CSV header record. |
| `batchSize` | `5000` | Rows validated and committed together. |
| `columns` | the grid columns | Target columns with `importType`, `required`, `unique`, `min`, `max`, `validate`. |
| `onInvalid` | `skip` | `skip`, `importWithErrors`, or `reject` (validates the whole file first, then commits only if every row is valid; needs a Blob, string or buffer). |
| `maxReportedErrors` | `1000` | Issues kept with their source line; the rest are counted. |
| `mode`, `keyField` | `append` | Commit mode per batch; `replace` applies to the first batch only. |
| `useWorker` | `false` | Decode and tokenize in the worker. |
| `totalBytes` | Blob size | Size hint for streams, for percent and ETA. |

Each batch is one `commitImport` (one history entry and one `importCommitted`
event), followed by an `importProgress` event (`phase`, `processedRows`,
`committedRows`, `bytesRead`, `totalBytes`, `percent`, `etaMs`, `batch`).
The aggregated report has `validCount`, `invalidCount`, `skippedCount`,
`errorCount`, `errors` (first N, with lines), `truncatedErrors`, and counts
`byColumn` and `byMessage`. Uniqueness is checked across batches, so `unique`
columns keep one key per row for the whole file. The CSV tokenizer is the
incremental twin of `parseCsv` (same quoting, line numbers and errors at any
chunk boundary); JSON Lines lines that are not JSON objects are reported with
their line number and skipped, and `__proto__`, `constructor` and `prototype`
keys are dropped.

## Accessibility

The live example uses a native `<progress>` (`role="progressbar"`, value 0–100)
named "Export progress", with `aria-valuetext` giving the percentage, rows done
and the ETA. Cancel is a regular button. Completion, cancellation and failure are
written to a named `role="status"` output, so they are announced.

## Limitations

- XLSX streaming writes one sheet with inline strings, stored (uncompressed) ZIP
  entries and ZIP32 limits (4 GiB); merged header groups are written flattened.
  Rows beyond 1,048,576 are cut with warning `xlsx-row-limit`.
- Row grouping, subtotals and totals are not streamed (warning
  `stream-row-model-ignored`); export leaf rows only.
- The value loop stays in the calling thread; only encoding moves to the worker.
- Streaming import supports CSV and JSON Lines; XLSX imports still read the whole
  workbook (GRID-A20-F21).

## Performance benchmark plan

No figures are published. To measure on real hardware: export 2,000,000 rows of
10 columns from a local mock source with chunk sizes 500, 1,000, 5,000 and 20,000,
with and without the worker, to a file handle; record wall time, `stats`, the
Long Tasks API entries (Chromium) and `performance.memory` before and after; run
each case 5 times on a cold page and report the median with the device, browser
and version.
