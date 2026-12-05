import {
  initialValue,
  instantiateKernel,
  jsAggregate,
  WASM32_MAX_BYTES,
  WASM64_MAX_BYTES,
  type AggregateOp,
  type KernelBuild,
  type WasmKernel,
} from './wasm-kernel.js';

export type EngineErrorCode =
  | 'instantiate-failed'
  | 'allocation-failed'
  | 'transfer'
  | 'worker-crashed'
  | 'not-loaded'
  | 'unknown-column'
  | 'invalid-request'
  | 'cancelled'
  | 'disposed'
  | 'internal';

export type FallbackReason =
  | 'memory64-unsupported'
  | 'webassembly-unsupported'
  | 'instantiate-failed'
  | 'allocation-failed';

/** Messages from the engine to the worker host. */
export type HostRequest =
  | {
      readonly type: 'init';
      readonly build: KernelBuild;
      readonly maxMemoryBytes: number;
      readonly chunkSize: number;
      readonly allocationLimitBytes?: number;
    }
  | {
      readonly type: 'load';
      readonly generation: number;
      readonly columns: Readonly<Record<string, Float64Array>>;
    }
  | {
      readonly type: 'query';
      readonly generation: number;
      readonly op: AggregateOp;
      readonly column: string;
    }
  | { readonly type: 'cancel'; readonly generation: number };

/** Messages from the worker host to the engine. */
export type HostResponse =
  | {
      readonly type: 'ready';
      readonly build: KernelBuild;
      readonly capacityBytes: number;
      readonly fallbackReason?: FallbackReason;
    }
  | {
      readonly type: 'loaded';
      readonly generation: number;
      readonly rows: number;
      readonly build: KernelBuild;
      readonly capacityBytes: number;
      readonly fallbackReason?: FallbackReason;
      readonly requestedBytes: number;
    }
  | {
      readonly type: 'result';
      readonly generation: number;
      readonly value: number | null;
      readonly build: KernelBuild;
      readonly elapsedMs: number;
    }
  | { readonly type: 'cancelled'; readonly generation: number }
  | {
      readonly type: 'error';
      readonly generation?: number;
      readonly code: EngineErrorCode;
      readonly message: string;
    };

/** The part of a DedicatedWorkerGlobalScope the host needs. */
export interface ColumnarWorkerScope {
  postMessage(message: HostResponse): void;
  addEventListener(
    type: 'message',
    listener: (event: { readonly data: HostRequest }) => void,
  ): void;
}

const now = () =>
  typeof performance === 'object' ? performance.now() : Date.now();
const nextTask = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });

/**
 * Runs the columnar engine inside a worker: call it from the worker module with
 * `startColumnarWorker(self)`. Queries run in chunks and yield between chunks,
 * so a `cancel` message stops a running query before its next chunk.
 */
export function startColumnarWorker(scope: ColumnarWorkerScope): void {
  let build: KernelBuild = 'js';
  let ceiling = WASM64_MAX_BYTES;
  let chunkSize = 65_536;
  let allocationLimit: number | undefined;
  let kernel: WasmKernel | undefined;
  let columns = new Map<string, { offset: number; data: Float64Array }>();
  let columnBuild: KernelBuild = 'js';
  let initFallback: FallbackReason | undefined;
  const cancelled = new Set<number>();
  let queue: Promise<void> = Promise.resolve();
  const post = (message: HostResponse) => scope.postMessage(message);
  const capacity = (selected: KernelBuild) =>
    selected === 'wasm64'
      ? Math.min(ceiling, WASM64_MAX_BYTES)
      : selected === 'wasm32'
        ? Math.min(ceiling, WASM32_MAX_BYTES)
        : ceiling;

  const init = async (request: Extract<HostRequest, { type: 'init' }>) => {
    ceiling = request.maxMemoryBytes;
    chunkSize = Math.max(1, Math.floor(request.chunkSize));
    allocationLimit = request.allocationLimitBytes;
    build = request.build;
    kernel = undefined;
    initFallback = undefined;
    columns = new Map();
    if (build !== 'js') {
      try {
        kernel = await instantiateKernel(build, ceiling);
      } catch {
        // CSP without 'wasm-unsafe-eval', or an engine that rejects the module.
        build = 'js';
        initFallback = 'instantiate-failed';
        post({
          type: 'ready',
          build,
          capacityBytes: capacity(build),
          fallbackReason: 'instantiate-failed',
        });
        return;
      }
    }
    post({ type: 'ready', build, capacityBytes: capacity(build) });
  };

  const load = (request: Extract<HostRequest, { type: 'load' }>) => {
    const entries = Object.entries(request.columns);
    const requestedBytes = entries.reduce((n, [, d]) => n + d.byteLength, 0);
    columns = new Map();
    columnBuild = build;
    let fallbackReason = initFallback;
    if (kernel) {
      const refused =
        (allocationLimit !== undefined && requestedBytes > allocationLimit) ||
        !kernel.ensureBytes(requestedBytes);
      if (refused) {
        // The engine (or the device) refused memory before the configured
        // ceiling: keep the data in JavaScript and use the TypeScript kernel.
        columnBuild = 'js';
        fallbackReason = 'allocation-failed';
      }
    }
    let offset = 0;
    for (const [id, data] of entries) {
      if (columnBuild !== 'js' && kernel) {
        kernel.view(offset, data.length).set(data);
        columns.set(id, { offset, data });
      } else columns.set(id, { offset: 0, data });
      offset += data.byteLength;
    }
    post({
      type: 'loaded',
      generation: request.generation,
      rows: entries[0]?.[1].length ?? 0,
      build: columnBuild,
      capacityBytes: capacity(columnBuild),
      requestedBytes,
      ...(fallbackReason && { fallbackReason }),
    });
  };

  const query = async (request: Extract<HostRequest, { type: 'query' }>) => {
    const { generation, op } = request;
    const column = columns.get(request.column);
    if (!column) {
      post({
        type: 'error',
        generation,
        code: columns.size ? 'unknown-column' : 'not-loaded',
        message: columns.size
          ? `Unknown column "${request.column}".`
          : 'No columns are loaded.',
      });
      return;
    }
    const started = now();
    const length = column.data.length;
    let acc = initialValue(op);
    for (let start = 0; start < length || start === 0; start += chunkSize) {
      if (cancelled.delete(generation)) {
        post({ type: 'cancelled', generation });
        return;
      }
      const size = Math.min(chunkSize, length - start);
      if (size > 0)
        acc =
          columnBuild !== 'js' && kernel
            ? kernel.run(op, column.offset + start * 8, size, acc)
            : jsAggregate(op, column.data, start, size, acc);
      if (start + chunkSize < length) await nextTask();
      if (length === 0) break;
    }
    if (cancelled.delete(generation)) {
      post({ type: 'cancelled', generation });
      return;
    }
    let value: number | null = acc;
    if ((op === 'min' || op === 'max') && acc === initialValue(op)) {
      // Only an empty (all-null) column keeps the initial value.
      const count = jsAggregate('count', column.data, 0, length, 0);
      if (count === 0) value = null;
    }
    post({
      type: 'result',
      generation,
      value,
      build: columnBuild,
      elapsedMs: now() - started,
    });
  };

  scope.addEventListener('message', ({ data }) => {
    if (data.type === 'cancel') {
      cancelled.add(data.generation);
      return;
    }
    queue = queue
      .then(() =>
        data.type === 'init'
          ? init(data)
          : data.type === 'load'
            ? load(data)
            : query(data),
      )
      .catch((error: unknown) =>
        post({
          type: 'error',
          ...('generation' in data && { generation: data.generation }),
          code: 'internal',
          message: error instanceof Error ? error.message : String(error),
        }),
      );
  });
}
