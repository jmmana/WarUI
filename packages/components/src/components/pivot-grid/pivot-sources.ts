/** Data sources of the pivot grid: async loads, streams, providers, workers. */
import {
  PivotEngine,
  createPivotEngine,
  pivotPathKey,
  type PivotAxisNode,
  type WarPivotGridChanges,
  type PivotEngineConfig,
  type WarPivotGridLayout,
  type WarPivotGridResult,
  PIVOT_RESULT_VERSION,
  pivotCellKey,
} from './pivot-engine.js';
import type { WarPivotGridRecord } from './pivot-schema.js';

// ------------------------------------------------------------ async loader

export type PivotLoadEnd = 'success' | 'error' | 'aborted' | 'superseded';

export interface PivotLoaderHooks {
  load(
    signal: AbortSignal,
    params: unknown,
  ): Promise<readonly WarPivotGridRecord[]>;
  onStart?(params: unknown): void;
  onLoaded(records: readonly WarPivotGridRecord[], params: unknown): void;
  onError?(error: unknown): void;
  onEnd?(reason: PivotLoadEnd): void;
}

/** Runs async loads. Only the most recent call can apply its result. */
export class PivotLoader {
  private controller: AbortController | undefined;
  private seq = 0;
  private last: unknown;
  loading = false;

  constructor(private readonly hooks: PivotLoaderHooks) {}

  async load(params?: unknown): Promise<void> {
    this.last = params;
    this.controller?.abort();
    if (this.loading) this.hooks.onEnd?.('superseded');
    const id = ++this.seq;
    const controller = (this.controller = new AbortController());
    this.loading = true;
    this.hooks.onStart?.(params);
    try {
      const records = await this.hooks.load(controller.signal, params);
      if (id !== this.seq) return;
      if (controller.signal.aborted) return this.end('aborted');
      this.hooks.onLoaded(records, params);
      this.end('success');
    } catch (error) {
      if (id !== this.seq) return;
      if (controller.signal.aborted || (error as Error)?.name === 'AbortError')
        return this.end('aborted');
      this.hooks.onError?.(error);
      this.end('error');
    }
  }

  private end(reason: PivotLoadEnd): void {
    this.loading = false;
    this.controller = undefined;
    this.hooks.onEnd?.(reason);
  }

  /** Loads again with the parameters of the last call. */
  reload(): Promise<void> {
    return this.load(this.last);
  }

  cancel(): void {
    if (!this.loading) return;
    this.seq += 1;
    this.controller?.abort();
    this.end('aborted');
  }
}

// ------------------------------------------------------------------ stream

export type WarPivotGridStreamMessage =
  | { type: 'upsert'; record: WarPivotGridRecord }
  | { type: 'remove'; key: unknown };

export interface PivotStreamOptions {
  flushInterval?: number;
  maxBatchSize?: number;
  /** Buffer limit. Default 10000. */
  maxBuffer?: number;
  overflowPolicy?: 'drop-oldest' | 'drop-newest' | 'coalesce';
  recordKey: string;
  /** Receives one batch. */
  apply(messages: WarPivotGridStreamMessage[]): void;
  onStatus?(status: WarPivotGridStreamStatus): void;
}

export interface WarPivotGridStreamStatus {
  buffered: number;
  dropped: number;
  /** Milliseconds the oldest buffered message has waited. */
  lag: number;
  paused: boolean;
}

/** Buffers stream messages and flushes them in batches. */
export class PivotStream {
  private buffer: WarPivotGridStreamMessage[] = [];
  private coalesced = new Map<unknown, WarPivotGridStreamMessage>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private dropped = 0;
  private oldest = 0;
  private paused = false;
  private readonly opts: Required<Omit<PivotStreamOptions, 'onStatus'>> &
    Pick<PivotStreamOptions, 'onStatus'>;

  constructor(options: PivotStreamOptions) {
    this.opts = {
      flushInterval: 100,
      maxBatchSize: 500,
      maxBuffer: 10000,
      overflowPolicy: 'coalesce',
      ...options,
    };
  }

  private keyOf(m: WarPivotGridStreamMessage): unknown {
    return m.type === 'upsert' ? m.record[this.opts.recordKey] : m.key;
  }

  private get size(): number {
    return this.opts.overflowPolicy === 'coalesce'
      ? this.coalesced.size
      : this.buffer.length;
  }

  push(message: WarPivotGridStreamMessage): void {
    if (!this.size) this.oldest = Date.now();
    if (this.opts.overflowPolicy === 'coalesce') {
      const k = this.keyOf(message);
      this.coalesced.delete(k);
      this.coalesced.set(k, message);
    } else if (this.buffer.length >= this.opts.maxBuffer) {
      this.dropped += 1;
      if (this.opts.overflowPolicy === 'drop-oldest') {
        this.buffer.shift();
        this.buffer.push(message);
      }
    } else this.buffer.push(message);
    this.schedule();
  }

  private schedule(): void {
    if (this.timer !== undefined || this.paused) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.flush();
    }, this.opts.flushInterval);
  }

  /** Sends up to `maxBatchSize` buffered messages. */
  flush(): void {
    if (this.paused || !this.size) return;
    const source =
      this.opts.overflowPolicy === 'coalesce'
        ? [...this.coalesced.values()]
        : this.buffer;
    const batch = source.slice(0, this.opts.maxBatchSize);
    if (this.opts.overflowPolicy === 'coalesce')
      for (const m of batch) this.coalesced.delete(this.keyOf(m));
    else this.buffer = this.buffer.slice(batch.length);
    this.opts.apply(batch);
    this.status();
    if (this.size) {
      this.oldest = Date.now();
      this.schedule();
    }
  }

  status(): WarPivotGridStreamStatus {
    const s = {
      buffered: this.size,
      dropped: this.dropped,
      lag: this.size ? Date.now() - this.oldest : 0,
      paused: this.paused,
    };
    this.opts.onStatus?.(s);
    return s;
  }

  pause(): void {
    this.paused = true;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.status();
  }

  resume(): void {
    this.paused = false;
    this.status();
    if (this.size) this.schedule();
  }

  dispose(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.buffer = [];
    this.coalesced.clear();
  }
}

/** Turns messages into one change set, deciding add or update by key. */
export function streamToChanges(
  messages: readonly WarPivotGridStreamMessage[],
  recordKey: string,
  exists: (key: unknown) => boolean,
): WarPivotGridChanges {
  const add: WarPivotGridRecord[] = [];
  const update: WarPivotGridRecord[] = [];
  const remove: unknown[] = [];
  const pending = new Set<unknown>();
  for (const m of messages) {
    if (m.type === 'remove') {
      if (exists(m.key) && !remove.includes(m.key)) remove.push(m.key);
      continue;
    }
    const k = m.record[recordKey];
    if (exists(k) || pending.has(k)) {
      const i = add.findIndex((r) => r[recordKey] === k);
      if (i >= 0) add[i] = m.record;
      else update.push(m.record);
    } else {
      add.push(m.record);
      pending.add(k);
    }
  }
  return { add, update, remove };
}

// --------------------------------------------------------------- providers

export const PIVOT_PROVIDER_CONTRACT = 1;

export interface PivotProviderCapabilities {
  contractVersion: number;
  members?: boolean;
  cells?: boolean;
  records?: boolean;
  cube?: boolean;
}
export interface PivotMembersRequest {
  axis: 'rows' | 'columns';
  field: string;
  parentPath: string[];
}
export interface PivotMembersResponse {
  members: { key: string; label?: string }[];
}
export interface PivotCellsRequest {
  rows: string[][];
  columns: string[][];
  values: { field: string; aggregate?: string }[];
}
export interface PivotCellsResponse {
  cells: { row: string[]; column: string[]; values: unknown[] }[];
}
export interface PivotRecordsRequest {
  row: string[];
  column: string[];
  skip?: number;
  take?: number;
}
export interface PivotRecordsResponse {
  records: WarPivotGridRecord[];
  total?: number;
}
export interface PivotProvider {
  getCapabilities():
    PivotProviderCapabilities | Promise<PivotProviderCapabilities>;
  getSchema?(): Promise<{
    fields: { name: string; caption?: string; dataType?: string }[];
  }>;
  getMembers?(request: PivotMembersRequest): Promise<PivotMembersResponse>;
  getCells?(request: PivotCellsRequest): Promise<PivotCellsResponse>;
  getRecords?(request: PivotRecordsRequest): Promise<PivotRecordsResponse>;
  dispose?(): void;
}

const isArr = (v: unknown): v is unknown[] => Array.isArray(v);

/** Throws a descriptive error when a payload breaks the published contract. */
export function validatePivotPayload(
  kind: 'members' | 'cells' | 'records' | 'schema',
  payload: unknown,
): void {
  const o = payload as Record<string, unknown> | null;
  const fail = (m: string): never => {
    throw new Error(`Invalid ${kind} payload: ${m}`);
  };
  if (!o || typeof o !== 'object') fail('not an object');
  if (kind === 'members') {
    if (!isArr(o?.['members'])) fail('"members" must be an array');
    for (const m of o?.['members'] as { key?: unknown }[])
      if (typeof m?.key !== 'string') fail('every member needs a string "key"');
  } else if (kind === 'cells') {
    if (!isArr(o?.['cells'])) fail('"cells" must be an array');
    for (const c of o?.['cells'] as Record<string, unknown>[])
      if (!isArr(c['row']) || !isArr(c['column']) || !isArr(c['values']))
        fail('every cell needs "row", "column" and "values" arrays');
  } else if (kind === 'records') {
    if (!isArr(o?.['records'])) fail('"records" must be an array');
  } else if (!isArr(o?.['fields'])) fail('"fields" must be an array');
}

/** Wraps a provider: negotiates the version and only calls declared methods. */
export class PivotProviderSession {
  capabilities: PivotProviderCapabilities | undefined;
  readonly calls: string[] = [];

  constructor(
    readonly provider: PivotProvider,
    private readonly options: { validate?: boolean } = {},
  ) {}

  async connect(): Promise<PivotProviderCapabilities> {
    const caps = await this.provider.getCapabilities();
    if (caps.contractVersion !== PIVOT_PROVIDER_CONTRACT)
      throw new Error(
        `Incompatible provider contract version ${String(caps.contractVersion)}; this grid speaks version ${PIVOT_PROVIDER_CONTRACT}`,
      );
    this.capabilities = caps;
    return caps;
  }

  private need(cap: 'members' | 'cells' | 'records'): void {
    if (!this.capabilities) throw new Error('Provider is not connected');
    if (!this.capabilities[cap])
      throw new Error(`Provider does not declare the "${cap}" capability`);
  }

  async members(r: PivotMembersRequest): Promise<PivotMembersResponse> {
    this.need('members');
    this.calls.push('getMembers');
    const res = await (
      this.provider.getMembers as NonNullable<PivotProvider['getMembers']>
    )(r);
    if (this.options.validate !== false) validatePivotPayload('members', res);
    return res;
  }

  async cells(r: PivotCellsRequest): Promise<PivotCellsResponse> {
    this.need('cells');
    this.calls.push('getCells');
    const res = await (
      this.provider.getCells as NonNullable<PivotProvider['getCells']>
    )(r);
    if (this.options.validate !== false) validatePivotPayload('cells', res);
    return res;
  }

  async records(r: PivotRecordsRequest): Promise<PivotRecordsResponse> {
    this.need('records');
    this.calls.push('getRecords');
    const res = await (
      this.provider.getRecords as NonNullable<PivotProvider['getRecords']>
    )(r);
    if (this.options.validate !== false) validatePivotPayload('records', res);
    return res;
  }

  dispose(): void {
    this.provider.dispose?.();
  }
}

/** Builds a result from a provider: only visible members and cells are asked for. */
export async function loadProviderResult(
  session: PivotProviderSession,
  layout: WarPivotGridLayout,
  expanded: { rows: ReadonlySet<string>; columns: ReadonlySet<string> },
): Promise<WarPivotGridResult> {
  const build = async (
    axis: 'rows' | 'columns',
    fields: readonly string[],
  ): Promise<PivotAxisNode> => {
    const root: PivotAxisNode = {
      key: '',
      label: '',
      path: [],
      depth: 0,
      level: '',
      children: [],
    };
    const fill = async (node: PivotAxisNode): Promise<void> => {
      const field = fields[node.depth];
      if (!field) return;
      const res = await session.members({ axis, field, parentPath: node.path });
      node.children = res.members.map((m) => ({
        key: m.key,
        label: m.label ?? m.key,
        path: [...node.path, m.key],
        depth: node.depth + 1,
        level: field,
        children: [],
      }));
      await Promise.all(
        node.children
          .filter((c) => expanded[axis].has(pivotPathKey(c.path)))
          .map(fill),
      );
    };
    if (fields.length) await fill(root);
    return root;
  };
  const [rowTree, colTree] = await Promise.all([
    build('rows', layout.rows),
    build('columns', layout.columns),
  ]);
  const flat = (n: PivotAxisNode): string[][] => [
    n.path,
    ...n.children.flatMap(flat),
  ];
  const res = await session.cells({
    rows: flat(rowTree),
    columns: flat(colTree),
    values: layout.values.map((v) => ({
      field: v.field,
      aggregate: v.aggregate,
    })),
  });
  const cells: Record<string, unknown[]> = {};
  for (const c of res.cells) cells[pivotCellKey(c.row, c.column)] = c.values;
  return {
    schemaVersion: PIVOT_RESULT_VERSION,
    rowTree,
    colTree,
    values: layout.values.map((v) => ({
      field: v.field,
      id: v.id ?? v.field,
      aggregate: v.aggregate ?? 'sum',
      caption: v.caption ?? v.field,
    })),
    cells,
    recordCount: 0,
  };
}

/** Checks any adapter against the contract. Returns one entry per check. */
export async function runProviderConformance(
  provider: PivotProvider,
  sample: { field: string; values: { field: string; aggregate?: string }[] },
): Promise<{ name: string; passed: boolean; message?: string }[]> {
  const out: { name: string; passed: boolean; message?: string }[] = [];
  const check = async (name: string, run: () => Promise<void> | void) => {
    try {
      await run();
      out.push({ name, passed: true });
    } catch (error) {
      out.push({ name, passed: false, message: (error as Error).message });
    }
  };
  const session = new PivotProviderSession(provider);
  await check('declares a compatible contract version', async () => {
    await session.connect();
  });
  const caps = session.capabilities;
  if (caps?.members)
    await check('getMembers returns string keys', async () => {
      await session.members({
        axis: 'rows',
        field: sample.field,
        parentPath: [],
      });
    });
  if (caps?.cells)
    await check('getCells returns row, column and values', async () => {
      await session.cells({ rows: [[]], columns: [[]], values: sample.values });
    });
  if (caps?.records)
    await check('getRecords returns an array', async () => {
      await session.records({ row: [], column: [], skip: 0, take: 1 });
    });
  await check('does not call undeclared capabilities', () => {
    for (const cap of ['members', 'cells', 'records'] as const)
      if (
        !caps?.[cap] &&
        session.calls.includes(`get${cap[0]?.toUpperCase()}${cap.slice(1)}`)
      )
        throw new Error(`called ${cap}`);
  });
  return out;
}

// -------------------------------------------------------------------- REST

export interface RestProviderOptions {
  endpoint: string;
  headers?: Record<string, string>;
  fetch?: typeof fetch;
  cache?: boolean;
  /** Requests made within this window are sent together in one tick. */
  batchWindow?: number;
  mapRequest?(op: string, body: unknown): { url?: string; init?: RequestInit };
  mapResponse?(op: string, json: unknown): unknown;
}

export interface RestPivotProvider extends PivotProvider {
  invalidate(): void;
  readonly requests: number;
}

/** Reference REST adapter: POST `{op, ...request}` as JSON. */
export function createRestProvider(
  options: RestProviderOptions,
): RestPivotProvider {
  const cache = new Map<string, Promise<unknown>>();
  const inflight = new Map<string, Promise<unknown>>();
  let count = 0;
  const send = (op: string, body: unknown): Promise<unknown> => {
    const key = `${op}\u0001${JSON.stringify(body)}`;
    if (options.cache !== false && cache.has(key))
      return cache.get(key) as Promise<unknown>;
    const pending = inflight.get(key);
    if (pending) return pending;
    const run = async (): Promise<unknown> => {
      if (options.batchWindow)
        await new Promise((r) => setTimeout(r, options.batchWindow));
      const mapped = options.mapRequest?.(op, body);
      count += 1;
      const fetcher = options.fetch ?? globalThis.fetch;
      const res = await fetcher(mapped?.url ?? options.endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...options.headers },
        body: JSON.stringify({ op, ...(body as object) }),
        ...mapped?.init,
      });
      if (!res.ok) throw new Error(`Pivot request failed: HTTP ${res.status}`);
      const json: unknown = await res.json();
      return options.mapResponse ? options.mapResponse(op, json) : json;
    };
    const p = run().finally(() => inflight.delete(key));
    inflight.set(key, p);
    if (options.cache !== false) {
      cache.set(key, p);
      p.catch(() => cache.delete(key));
    }
    return p;
  };
  return {
    getCapabilities: () =>
      send('capabilities', {}) as Promise<PivotProviderCapabilities>,
    getSchema: () =>
      send('schema', {}) as Promise<{ fields: { name: string }[] }>,
    getMembers: (r) => send('members', r) as Promise<PivotMembersResponse>,
    getCells: (r) => send('cells', r) as Promise<PivotCellsResponse>,
    getRecords: (r) => send('records', r) as Promise<PivotRecordsResponse>,
    invalidate: () => cache.clear(),
    get requests() {
      return count;
    },
  };
}

// -------------------------------------------------------------------- cube

export interface CubeLevel {
  name: string;
  caption?: string;
}
export interface CubeDimension {
  name: string;
  caption?: string;
  levels: CubeLevel[];
}
export interface CubeMeasure {
  name: string;
  caption?: string;
  format?: unknown;
}
export interface CubeMetadata {
  dimensions: CubeDimension[];
  measures: CubeMeasure[];
}
export interface CubeProvider extends PivotProvider {
  getCubes(): Promise<string[]>;
  getCubeMetadata(cube: string): Promise<CubeMetadata>;
  getLevelMembers(request: {
    cube: string;
    dimension: string;
    level: string;
    parentPath: string[];
  }): Promise<PivotMembersResponse>;
}

export interface WarPivotGridCubeField {
  name: string;
  caption: string;
  kind: 'dimension' | 'level' | 'measure';
  children?: WarPivotGridCubeField[];
  format?: unknown;
}

/** The field list tree of one cube, exactly as the metadata describes it. */
export function cubeFields(meta: CubeMetadata): WarPivotGridCubeField[] {
  return [
    ...meta.dimensions.map((d) => ({
      name: d.name,
      caption: d.caption ?? d.name,
      kind: 'dimension' as const,
      children: d.levels.map((l) => ({
        name: `${d.name}.${l.name}`,
        caption: l.caption ?? l.name,
        kind: 'level' as const,
      })),
    })),
    ...meta.measures.map((m) => ({
      name: m.name,
      caption: m.caption ?? m.name,
      kind: 'measure' as const,
      ...(m.format === undefined ? {} : { format: m.format }),
    })),
  ];
}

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

export type { PivotEngine };

/** A server-defined measure format applies unless the caller overrides it. */
export function resolveCubeFormat(
  measure: CubeMeasure,
  override?: unknown,
): unknown {
  return override ?? measure.format;
}
