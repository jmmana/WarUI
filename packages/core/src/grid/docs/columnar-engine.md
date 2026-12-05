# Worker-based columnar WebAssembly engine (GRID-A01-F30)

`createColumnarEngine` runs typed column aggregates (`sum`, `min`, `max`,
`count`) away from rendering. A dedicated worker hosts the engine
(`startColumnarWorker(self)`); results are keyed by query generation.

```ts
// columnar-engine.worker.ts
import { startColumnarWorker } from '@warlockcode/warui-core';
startColumnarWorker(self);

// main thread
const engine = createColumnarEngine({
  wasmBuild: 'auto',
  createWorker: () =>
    new Worker(new URL('./columnar-engine.worker.ts', import.meta.url), {
      type: 'module',
    }),
  onEngineError: (error) => console.warn(error.code),
});
await engine.load({ amount: Float64Array.from(rows, (r) => r.amount ?? NaN) });
const { value, build } = await engine.query({ op: 'sum', column: 'amount' })
  .result;
```

## What is WebAssembly and what is not

- The `wasm32` and `wasm64` kernels are real WebAssembly modules. A small
  TypeScript encoder (`buildKernelModule`) emits their bytes at run time; no
  wasm toolchain and no `eval` are involved. Each module exports one linear
  memory and `sum`, `min`, `max`, `count` and `grow`.
- `wasm64` uses the Memory64 proposal (64-bit addresses, declared maximum up to
  16 GiB). `wasm32` addresses at most 4 GiB.
- The `js` build is a pure TypeScript kernel with the same left-to-right
  evaluation order, so all builds return bit-identical results.
- There is no SIMD and no multi-threading inside the kernel. No performance
  numbers are claimed; the demo only shows measured times.

## API

| Name | Description |
| --- | --- |
| `wasmBuild` | `'auto'` (default), `'wasm64'`, `'wasm32'` or `'js'`. `auto` picks wasm64 when `WebAssembly.validate` accepts the Memory64 kernel, then wasm32, then js. |
| `maxMemoryBytes` | Configurable ceiling (default and maximum 16 GiB). wasm32 is capped at 4 GiB. Actual browser and device limits may be lower. |
| `createWorker` | Factory for the worker. Without it the host runs in the calling thread (SSR, tests, a CSP without `worker-src`). |
| `chunkSize` | Values per chunk. A cancelled query stops before its next chunk. |
| `simulate` | `{ webAssembly?: false, memory64?: false, allocationLimitBytes?: number }` for demos and tests. |
| `getEngineCapabilities()` | `webAssembly`, `memory64`, `worker`, `requestedBuild`, `selectedBuild`, `capacityBytes`, `maxMemoryBytes`, `fallbackReason`. |
| `onEngineError` | `EngineError` with code `allocation-failed`, `transfer`, `worker-crashed`, `instantiate-failed`, `not-loaded`, `unknown-column`, `invalid-request`, `internal`. |
| `load(columns, { transfer })` | Sends `Float64Array` (or number/null arrays) columns; null becomes NaN and is skipped by every aggregate. |
| `query({ op, column })` | Returns `{ generation, result, cancel() }`. |
| `getLatestResult()` / `onResult()` | The newest applied result. An older result that arrives late resolves with `applied: false` and is not applied. |

## Fallbacks and errors

- Forced `wasm64` without Memory64 selects `wasm32` with reason
  `memory64-unsupported` and a 4 GiB capacity. No WebAssembly selects `js`.
- Instantiation blocked (for example a CSP without `'wasm-unsafe-eval'`) falls
  back to `js` with reason `instantiate-failed`.
- When `memory.grow` is refused before the ceiling, the data stays in
  JavaScript, the `js` kernel answers, and `onEngineError` receives
  `allocation-failed`.
- A worker `error` event rejects pending work with `worker-crashed`; the next
  request starts a new worker and resends columns loaded by copy. Columns
  loaded with `transfer: true` must be loaded again.
- `postMessage` failures (for example a detached buffer) reject with
  `transfer`.

## Accessibility

The demo labels the build selector and the simulation checkbox and announces
completion or failure in a polite status region without moving focus.
