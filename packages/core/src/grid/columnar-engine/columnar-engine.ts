import type { Unsubscribe } from '../state.js';
import {
  supportsMemory64,
  supportsWebAssembly,
  WASM32_MAX_BYTES,
  WASM64_MAX_BYTES,
  type AggregateOp,
  type KernelBuild,
} from './wasm-kernel.js';
import {
  startColumnarWorker,
  type ColumnarWorkerScope,
  type EngineErrorCode,
  type FallbackReason,
  type HostRequest,
  type HostResponse,
} from './worker-host.js';

export type WasmBuild = 'auto' | KernelBuild;

export class EngineError extends Error {
  override name = 'EngineError';
  readonly code: EngineErrorCode;
  readonly generation?: number;
  constructor(
    code: EngineErrorCode,
    message: string,
    options: { generation?: number; cause?: unknown } = {},
  ) {
    super(
      message,
      options.cause === undefined ? undefined : { cause: options.cause },
    );
    this.code = code;
    if (options.generation !== undefined) this.generation = options.generation;
  }
}

/** The part of `Worker` the engine uses. */
export interface WorkerLike {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  addEventListener(type: string, listener: (event: Event) => void): void;
  terminate(): void;
}

export interface EngineCapabilities {
  readonly webAssembly: boolean;
  readonly memory64: boolean;
  /** True when queries run in a worker created by `createWorker`. */
  readonly worker: boolean;
  readonly requestedBuild: WasmBuild;
  readonly selectedBuild: KernelBuild;
  /** Address-space ceiling of the selected build, capped by `maxMemoryBytes`. */
  readonly capacityBytes: number;
  readonly maxMemoryBytes: number;
  readonly fallbackReason?: FallbackReason;
}

export interface ColumnarEngineOptions {
  /** Build to use. `auto` (default) picks wasm64, then wasm32, then js. */
  readonly wasmBuild?: WasmBuild;
  /** Configurable memory ceiling. Defaults to 16 GiB; wasm32 is capped at 4 GiB. */
  readonly maxMemoryBytes?: number;
  /** Creates the worker that runs queries. Without it queries run in this thread. */
  readonly createWorker?: () => WorkerLike;
  /** Values per chunk; a cancelled query stops before its next chunk. */
  readonly chunkSize?: number;
  /** Capability simulation for demos and tests. */
  readonly simulate?: {
    readonly webAssembly?: boolean;
    readonly memory64?: boolean;
    /** Treat allocations above this many bytes as refused by the device. */
    readonly allocationLimitBytes?: number;
  };
  readonly onEngineError?: (error: EngineError) => void;
}

export interface QueryResult {
  readonly generation: number;
  readonly op: AggregateOp;
  readonly column: string;
  readonly value: number | null;
  readonly build: KernelBuild;
  /** Measured time inside the worker, in milliseconds. */
  readonly elapsedMs: number;
  /** False when a newer result was already applied (the result is stale). */
  readonly applied: boolean;
}

export interface QueryHandle {
  readonly generation: number;
  readonly result: Promise<QueryResult>;
  /** Stops the query; its result never replaces another result. */
  cancel(): void;
}

export interface ColumnarEngine {
  getEngineCapabilities(): EngineCapabilities;
  /** Resolves when the worker has instantiated the selected build. */
  ready(): Promise<EngineCapabilities>;
  load(
    columns: Readonly<
      Record<string, Float64Array | readonly (number | null)[]>
    >,
    options?: { readonly transfer?: boolean },
  ): Promise<{ readonly rows: number }>;
  query(request: {
    readonly op: AggregateOp;
    readonly column: string;
  }): QueryHandle;
  /** The newest applied result. */
  getLatestResult(): QueryResult | undefined;
  onResult(listener: (result: QueryResult) => void): Unsubscribe;
  dispose(): void;
}

/** Selects a build from the request and the detected (or simulated) support. */
export function probeEngineCapabilities(
  options: Pick<
    ColumnarEngineOptions,
    'wasmBuild' | 'maxMemoryBytes' | 'simulate' | 'createWorker'
  > = {},
): EngineCapabilities {
  const requested = options.wasmBuild ?? 'auto';
  const maxMemoryBytes = Math.min(
    options.maxMemoryBytes ?? WASM64_MAX_BYTES,
    WASM64_MAX_BYTES,
  );
  const webAssembly =
    options.simulate?.webAssembly !== false && supportsWebAssembly();
  const memory64 =
    webAssembly && options.simulate?.memory64 !== false && supportsMemory64();
  let selected: KernelBuild = requested === 'auto' ? 'wasm64' : requested;
  let fallbackReason: FallbackReason | undefined;
  if (selected !== 'js' && !webAssembly) {
    selected = 'js';
    if (requested !== 'auto') fallbackReason = 'webassembly-unsupported';
  } else if (selected === 'wasm64' && !memory64) {
    selected = 'wasm32';
    if (requested !== 'auto') fallbackReason = 'memory64-unsupported';
  }
  return {
    webAssembly,
    memory64,
    worker: typeof options.createWorker === 'function',
    requestedBuild: requested,
    selectedBuild: selected,
    capacityBytes:
      selected === 'wasm32'
        ? Math.min(maxMemoryBytes, WASM32_MAX_BYTES)
        : maxMemoryBytes,
    maxMemoryBytes,
    ...(fallbackReason && { fallbackReason }),
  };
}

/** Runs the worker host in this thread; messages are structured-cloned like postMessage. */
export function createInlineWorker(): WorkerLike {
  const toHost: ((event: { data: HostRequest }) => void)[] = [];
  const toEngine = new Map<string, ((event: Event) => void)[]>();
  let terminated = false;
  const scope: ColumnarWorkerScope = {
    postMessage(message) {
      const data = structuredClone(message);
      setTimeout(() => {
        if (terminated) return;
        const event = new MessageEvent('message', { data });
        for (const listener of toEngine.get('message') ?? []) listener(event);
      }, 0);
    },
    addEventListener: (_type, listener) => void toHost.push(listener),
  };
  startColumnarWorker(scope);
  return {
    postMessage(message, transfer) {
      const data = structuredClone(message, { transfer: transfer ?? [] });
      setTimeout(() => {
        if (terminated) return;
        for (const listener of toHost) listener({ data: data as HostRequest });
      }, 0);
    },
    addEventListener(type, listener) {
      toEngine.set(type, [...(toEngine.get(type) ?? []), listener]);
    },
    terminate: () => void (terminated = true),
  };
}

interface Pending {
  readonly resolve: (value: QueryResult) => void;
  readonly reject: (error: EngineError) => void;
  readonly request: { readonly op: AggregateOp; readonly column: string };
}

/**
 * Creates the optional typed columnar engine. Queries run in a worker (or in
 * this thread without `createWorker`) and results are keyed by generation, so
 * a cancelled or superseded query never replaces a newer result.
 */
export function createColumnarEngine(
  options: ColumnarEngineOptions = {},
): ColumnarEngine {
  const probed = probeEngineCapabilities(options);
  let capabilities = probed;
  const chunkSize = options.chunkSize ?? 65_536;
  let generation = 0;
  let appliedGeneration = 0;
  let latest: QueryResult | undefined;
  let disposed = false;
  let worker: WorkerLike | undefined;
  let readyPromise: Promise<EngineCapabilities> | undefined;
  let resolveReady: ((value: EngineCapabilities) => void) | undefined;
  let loaded: Record<string, Float64Array> | undefined;
  const queries = new Map<number, Pending>();
  const loads = new Map<
    number,
    {
      resolve: (value: { rows: number }) => void;
      reject: (error: EngineError) => void;
    }
  >();
  const listeners = new Set<(result: QueryResult) => void>();

  const report = (error: EngineError) => {
    try {
      options.onEngineError?.(error);
    } catch {
      // Host callbacks never break the engine.
    }
  };
  const fail = (error: EngineError) => {
    report(error);
    return error;
  };

  const onMessage = (data: HostResponse) => {
    switch (data.type) {
      case 'ready':
      case 'loaded': {
        const reason = data.fallbackReason ?? probed.fallbackReason;
        capabilities = {
          webAssembly: probed.webAssembly,
          memory64: probed.memory64,
          worker: probed.worker,
          requestedBuild: probed.requestedBuild,
          maxMemoryBytes: probed.maxMemoryBytes,
          selectedBuild: data.build,
          capacityBytes: data.capacityBytes,
          ...(reason && { fallbackReason: reason }),
        };
        if (data.type === 'ready') resolveReady?.(capabilities);
        else {
          if (data.fallbackReason === 'allocation-failed')
            report(
              new EngineError(
                'allocation-failed',
                `The ${capabilities.requestedBuild} build could not allocate ${data.requestedBytes} bytes; the TypeScript kernel runs instead.`,
                { generation: data.generation },
              ),
            );
          loads.get(data.generation)?.resolve({ rows: data.rows });
          loads.delete(data.generation);
        }
        return;
      }
      case 'result': {
        const pending = queries.get(data.generation);
        if (!pending) return; // cancelled: dropped
        queries.delete(data.generation);
        const applied = data.generation > appliedGeneration;
        const result: QueryResult = {
          generation: data.generation,
          op: pending.request.op,
          column: pending.request.column,
          value: data.value,
          build: data.build,
          elapsedMs: data.elapsedMs,
          applied,
        };
        if (applied) {
          appliedGeneration = data.generation;
          latest = result;
          for (const listener of [...listeners]) {
            try {
              listener(result);
            } catch {
              // Listener errors never break delivery.
            }
          }
        }
        pending.resolve(result);
        return;
      }
      case 'cancelled':
        return;
      case 'error': {
        const error = new EngineError(data.code, data.message, {
          ...(data.generation !== undefined && {
            generation: data.generation,
          }),
        });
        report(error);
        if (data.generation === undefined) return;
        queries.get(data.generation)?.reject(error);
        queries.delete(data.generation);
        loads.get(data.generation)?.reject(error);
        loads.delete(data.generation);
      }
    }
  };

  const crash = (cause: unknown) => {
    const failed = worker;
    worker = undefined;
    readyPromise = undefined;
    resolveReady?.(capabilities);
    try {
      failed?.terminate();
    } catch {
      // Already gone.
    }
    const error = fail(
      new EngineError(
        'worker-crashed',
        'The columnar engine worker stopped; the next request starts a new one.',
        { cause },
      ),
    );
    for (const pending of queries.values()) pending.reject(error);
    for (const pending of loads.values()) pending.reject(error);
    queries.clear();
    loads.clear();
  };

  const send = (message: HostRequest, transfer?: Transferable[]) => {
    const target = connect();
    try {
      target.postMessage(message, transfer);
    } catch (cause) {
      throw fail(
        new EngineError(
          'transfer',
          `The ${message.type} message could not be transferred to the worker.`,
          {
            cause,
            ...('generation' in message && {
              generation: message.generation,
            }),
          },
        ),
      );
    }
  };

  function connect(): WorkerLike {
    if (worker) return worker;
    const created = options.createWorker?.() ?? createInlineWorker();
    worker = created;
    created.addEventListener('message', (event) => {
      if (worker === created)
        onMessage((event as MessageEvent<HostResponse>).data);
    });
    created.addEventListener('error', (event) => {
      if (worker !== created) return;
      event.preventDefault?.();
      crash(event);
    });
    created.addEventListener('messageerror', (event) => {
      if (worker === created)
        report(
          new EngineError('transfer', 'A worker message could not be read.', {
            cause: event,
          }),
        );
    });
    readyPromise = new Promise((resolve) => (resolveReady = resolve));
    created.postMessage({
      type: 'init',
      build: capabilities.selectedBuild,
      maxMemoryBytes: capabilities.maxMemoryBytes,
      chunkSize,
      ...(options.simulate?.allocationLimitBytes !== undefined && {
        allocationLimitBytes: options.simulate.allocationLimitBytes,
      }),
    } satisfies HostRequest);
    // Columns loaded by copy are sent again to a restarted worker.
    if (loaded)
      created.postMessage({
        type: 'load',
        generation: ++generation,
        columns: loaded,
      } satisfies HostRequest);
    return created;
  }

  const alive = () => {
    if (disposed)
      throw new EngineError('disposed', 'The columnar engine is disposed.');
  };

  return {
    getEngineCapabilities: () => capabilities,
    ready() {
      alive();
      connect();
      return readyPromise ?? Promise.resolve(capabilities);
    },
    load(columns, loadOptions = {}) {
      alive();
      const typed: Record<string, Float64Array> = {};
      let rows: number | undefined;
      for (const [id, values] of Object.entries(columns)) {
        const data =
          values instanceof Float64Array
            ? values
            : Float64Array.from(values, (v) => (v === null ? Number.NaN : v));
        if (rows !== undefined && data.length !== rows)
          return Promise.reject(
            new EngineError(
              'invalid-request',
              'Every column needs the same length.',
            ),
          );
        rows = data.length;
        typed[id] = data;
      }
      const id = ++generation;
      return new Promise((resolve, reject: (error: EngineError) => void) => {
        loads.set(id, { resolve, reject });
        try {
          const transfer = loadOptions.transfer
            ? Object.values(typed).map((d) => d.buffer)
            : undefined;
          send({ type: 'load', generation: id, columns: typed }, transfer);
          loaded = loadOptions.transfer ? undefined : typed;
        } catch (error) {
          loads.delete(id);
          reject(error as EngineError);
        }
      });
    },
    query(request) {
      alive();
      const id = ++generation;
      let pending!: Pending;
      const result = new Promise<QueryResult>((resolve, reject) => {
        pending = {
          resolve,
          reject,
          request: { op: request.op, column: request.column },
        };
      });
      queries.set(id, pending);
      try {
        send({
          type: 'query',
          generation: id,
          op: request.op,
          column: request.column,
        });
      } catch (error) {
        queries.delete(id);
        pending.reject(error as EngineError);
      }
      return {
        generation: id,
        result,
        cancel() {
          const waiting = queries.get(id);
          if (!waiting) return;
          queries.delete(id);
          waiting.reject(
            new EngineError('cancelled', `Query ${id} was cancelled.`, {
              generation: id,
            }),
          );
          try {
            worker?.postMessage({
              type: 'cancel',
              generation: id,
            } satisfies HostRequest);
          } catch {
            // The result is dropped on arrival anyway.
          }
        },
      };
    },
    getLatestResult: () => latest,
    onResult(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      const error = new EngineError(
        'disposed',
        'The columnar engine is disposed.',
      );
      for (const pending of queries.values()) pending.reject(error);
      for (const pending of loads.values()) pending.reject(error);
      queries.clear();
      loads.clear();
      listeners.clear();
      worker?.terminate();
      worker = undefined;
      loaded = undefined;
    },
  };
}
