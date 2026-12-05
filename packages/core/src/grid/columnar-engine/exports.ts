export {
  createColumnarEngine,
  createInlineWorker,
  EngineError,
  probeEngineCapabilities,
  type ColumnarEngine,
  type ColumnarEngineOptions,
  type EngineCapabilities,
  type QueryHandle,
  type QueryResult,
  type WasmBuild,
  type WorkerLike,
} from './columnar-engine.js';
export {
  startColumnarWorker,
  type ColumnarWorkerScope,
  type EngineErrorCode,
  type FallbackReason,
  type HostRequest,
  type HostResponse,
} from './worker-host.js';
export {
  buildKernelModule,
  jsAggregate,
  supportsMemory64,
  WASM32_MAX_BYTES,
  WASM64_MAX_BYTES,
  type AggregateOp,
  type KernelBuild,
} from './wasm-kernel.js';
