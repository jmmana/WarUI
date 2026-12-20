import type { WarPivotGridRecord } from './pivot-schema.js';
import { type PivotEngineConfig, type WarPivotGridLayout, type WarPivotGridResult, createPivotEngine } from './pivot-engine.js';

// ------------------------------------------------------------------ worker

export interface PivotWorkerModule {
  calculators?: Record<string, (record: WarPivotGridRecord) => unknown>;
  aggregators?: Record<
    string,
    import('./pivot-aggregators.js').WarPivotGridAggregator
  >;
}

const workerModules = new Map<string, PivotWorkerModule>();


/** Registers the functions a worker may use; call it in the worker script. */
export function registerPivotWorkerModule(
  name: string,
  module: PivotWorkerModule,
): void {
  workerModules.set(name, module);
}


export interface PivotWorkerRequest {
  id: number;
  type: 'compute';
  config: Omit<PivotEngineConfig, 'registry'> & { module?: string };
  records: readonly WarPivotGridRecord[];
  layout: WarPivotGridLayout;
}

export interface PivotWorkerResponse {
  id: number;
  type: 'result' | 'error' | 'progress';
  result?: WarPivotGridResult;
  error?: string;
  phase?: string;
}


/** The message handler a worker script installs. */
export function handlePivotWorkerMessage(
  msg: PivotWorkerRequest,
  post: (response: PivotWorkerResponse) => void,
): void {
  try {
    post({ id: msg.id, type: 'progress', phase: 'start' });
    const mod = msg.config.module
      ? workerModules.get(msg.config.module)
      : undefined;
    const fields = (msg.config.fields ?? []).map((f) => {
      const calc = mod?.calculators?.[f.name];
      return calc ? { ...f, calculate: calc } : f;
    });
    const engine = createPivotEngine({ ...msg.config, fields });
    for (const [name, def] of Object.entries(mod?.aggregators ?? {}))
      engine.registerAggregator(name, def, { override: true });
    engine.setData(msg.records);
    engine.setLayout(msg.layout);
    post({ id: msg.id, type: 'result', result: engine.compute() });
    engine.dispose();
  } catch (error) {
    post({ id: msg.id, type: 'error', error: String(error) });
  }
}


export interface PivotWorkerLike {
  postMessage(message: unknown): void;
  terminate(): void;
  onmessage: ((event: { data: PivotWorkerResponse }) => void) | null;
  onerror: ((event: unknown) => void) | null;
}


export interface WarPivotGridWorkerOptions {
  enabled?: boolean;
  url?: string;
  poolSize?: number;
  transfer?: boolean;
  /** Creates a worker; defaults to `new Worker(url)`. */
  factory?: () => PivotWorkerLike;
  onStatus?(status: { state: 'ready' | 'fallback'; reason?: string }): void;
  onProgress?(phase: string): void;
}


/** Runs computations in a worker, falling back to the main thread. */
export class PivotWorkerClient {
  private workers: PivotWorkerLike[] = [];
  private seq = 0;
  private next = 0;
  private broken = false;
  private readonly waiting = new Map<
    number,
    { ok(r: WarPivotGridResult): void; fail(e: Error): void }
  >();

  constructor(private readonly options: WarPivotGridWorkerOptions) {}

  private ensure(): boolean {
    if (this.broken) return false;
    if (this.workers.length) return true;
    try {
      const make =
        this.options.factory ??
        (this.options.url
          ? () =>
              new (
                globalThis as unknown as {
                  Worker: new (u: string) => PivotWorkerLike;
                }
              ).Worker(this.options.url as string)
          : undefined);
      if (!make) throw new Error('no worker url or factory');
      for (let i = 0; i < (this.options.poolSize ?? 1); i += 1) {
        const w = make();
        w.onmessage = (e) => this.receive(e.data);
        w.onerror = () => this.fallback('error');
        this.workers.push(w);
      }
      this.options.onStatus?.({ state: 'ready' });
      return true;
    } catch {
      this.fallback('unavailable');
      return false;
    }
  }

  private fallback(reason: string): void {
    this.broken = true;
    for (const w of this.workers) w.terminate();
    this.workers = [];
    this.options.onStatus?.({ state: 'fallback', reason });
    for (const [, p] of this.waiting) p.fail(new Error(`worker ${reason}`));
    this.waiting.clear();
  }

  private receive(r: PivotWorkerResponse): void {
    if (r.type === 'progress') return this.options.onProgress?.(r.phase ?? '');
    const w = this.waiting.get(r.id);
    if (!w) return;
    this.waiting.delete(r.id);
    if (r.type === 'result' && r.result) w.ok(r.result);
    else w.fail(new Error(r.error ?? 'worker failed'));
  }

  /** Computes in a worker; on failure computes on the main thread. */
  async compute(
    config: PivotWorkerRequest['config'],
    records: readonly WarPivotGridRecord[],
    layout: WarPivotGridLayout,
    local: () => WarPivotGridResult,
  ): Promise<WarPivotGridResult> {
    if (this.options.enabled === false || !this.ensure()) return local();
    const id = ++this.seq;
    const worker = this.workers[
      this.next++ % this.workers.length
    ] as PivotWorkerLike;
    try {
      return await new Promise<WarPivotGridResult>((ok, fail) => {
        this.waiting.set(id, { ok, fail });
        worker.postMessage({
          id,
          type: 'compute',
          config,
          records,
          layout,
        } satisfies PivotWorkerRequest);
      });
    } catch {
      return local();
    }
  }

  dispose(): void {
    for (const w of this.workers) w.terminate();
    this.workers = [];
  }
}
