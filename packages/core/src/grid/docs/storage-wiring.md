# Column store and columnar engine wiring in createGrid

`createGrid` accepts two injected, already-created objects. Nothing is imported at runtime from the engines, so apps that do not use them pay no bundle cost.

| Option | Effect |
| --- | --- |
| `columnStore` (GRID-A01-F29) | Opened store (memory, OPFS or native bridge) becomes the remote row source when `remoteSource` is not set. Pass `rows: []`. `api.getColumnStore()` returns it. The grid never closes an injected store. |
| `columnarEngine` (GRID-A01-F30) | `api.aggregateColumn(op, columnId)` runs in the engine (wasm64, wasm32 or the engine's JS build, chosen by the engine). Without an engine it reduces in TypeScript, so the public API works everywhere. `api.getColumnarEngine()` returns it. |

`aggregateColumn` returns `{ value, via: 'engine' | 'ts', build?, elapsedMs }`. In column-store mode it covers every stored row; in local mode it covers the visible rows.

## Benchmark (measured, not claimed)

Reproduce: `WARUI_BENCH=1 WARUI_BENCH_OUT=bench-result.json pnpm --filter @warlockcode/warui-core exec vitest run src/grid/storage-bench.test.ts`

Measured on one machine (v24.4.1, darwin-arm64), memory backend, `aggregateColumn('sum', 'amount')` end to end (reads the whole store each call, then reduces). Times are wall-clock milliseconds over 5 runs. Re-run on your hardware before quoting anything.

| Rows | Variant | Selected build | First run | Median | Best |
| --- | --- | --- | --- | --- | --- |
| 100,000 | typescript-no-engine | n/a | 15.9 | 5.6 | 4.2 |
| 100,000 | engine-js | js | 24.7 | 11 | 9.8 |
| 100,000 | engine-wasm32 | wasm32 | 16.2 | 11.1 | 8.1 |
| 100,000 | engine-wasm64 | wasm64 | 14.4 | 7.7 | 6.9 |
| 1,000,000 | typescript-no-engine | n/a | 61.9 | 42 | 38.7 |
| 1,000,000 | engine-js | js | 103 | 63.1 | 58.5 |
| 1,000,000 | engine-wasm32 | wasm32 | 97.8 | 56.1 | 53.7 |
| 1,000,000 | engine-wasm64 | wasm64 | 95.2 | 55.3 | 52.9 |

Reading the table: in this end-to-end path the TypeScript reduction was not slower than the engine paths, because reading pages from the store and converting values dominate. The benchmark does not show a kernel speed-up; it does not isolate kernel time. A kernel-only measurement would need `engine.query(...).result.elapsedMs` on an already loaded column.
