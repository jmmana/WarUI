import { devWarn } from '../../base/dev-warn.js';
import { PivotEngine, getMemberPathKey } from './pivot-engine.js';
import type { PivotAxisNode, WarPivotGridChangeResult, WarPivotGridChanges } from './pivot-engine.js';
import type { Snapshot } from './pivot-grid-diagnostics.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridPreserveState } from './pivot-grid-render-types.js';
import type { WarPivotGridRecord } from './pivot-schema.js';
import { PivotLoader, PivotProviderSession, PivotStream, cubeFields, loadProviderResult, streamToChanges } from './pivot-sources.js';
import type { CubeProvider } from './pivot-sources.js';

/** Executes bind for WarPivotGrid. */
export function syncBind(host: PivotGridHost, records: readonly WarPivotGridRecord[], keep?: Snapshot): void {
  host.engine?.dispose();
  const engine = new PivotEngine(host.config());
  host.engine = engine;
  const forward = (name: string, event: string) =>
    engine.on(name, (detail) => host.emit(event, detail));
  forward('schemaInferred', 'schema-inferred');
  forward('dataQualityIssues', 'data-quality-issues');
  forward('changesApplied', 'changes-applied');
  forward('layoutRejected', 'layout-rejected');
  engine.on('aggregated', (detail) => {
    host.precisionIds.clear();
    host.emit('aggregation-complete', detail);
  });
  forward('cellError', 'cell-error');
  engine.on('precisionWarning', (detail) => {
    const d = detail as { id?: string; field?: string; cells?: string[] };
    host.precisionIds.set(d.id ?? d.field ?? '', d.cells?.length ?? 0);
    host.requestUpdate();
    host.emit('precision-warning', detail);
  });
  forward('aggregateRegistered', 'aggregate-registered');
  for (const [name, c] of host.customAggregates)
    engine.registerAggregator(name, c.def, { override: c.override });
  for (const [name, f] of host.expressionFns)
    engine.registerExpressionFunction(name, f.fn, f.sig);
  engine.setData(records);
  if (keep?.o.filters) host.pruneFilters(keep.filters);
  const rejected = engine.setLayout(host.currentLayout()).rejected;
  for (const r of rejected) devWarn('war-pivot-grid', r.reason, true);
  host.emit('data-loaded', { count: records.length });
  for (const [field, diags] of Object.entries(
    host.compiledCalc().diagnostics,
  ))
    for (const d of diags) host.emit('calc-field-error', { field, ...d });
  if (keep) host.reconcile(keep);
  host.publish();
}

/** Executes publish for WarPivotGrid. */
export function handlePublish(host: PivotGridHost): void {
  const engine = host.engine;
  if (!engine) return;
  if (host.worker?.enabled || host.computeMode === 'worker') {
    host.emit('compute-start', { mode: 'worker' });
    host.a11yCalcStart();
    void host.workerCompute()
      .then(() => {
        host.emit('compute-end', { mode: 'worker' });
        host.a11yCalcEnd();
      })
      .catch((error: unknown) => host.a11yCalcFail(error));
    return;
  }
  host.a11yCalcStart();
  try {
    host.result = host.post(engine.compute());
  } catch (error) {
    host.a11yCalcFail(error);
    throw error;
  }
  host.report();
  host.a11yCalcEnd();
}

/** Executes report for WarPivotGrid. */
export function handleReport(host: PivotGridHost): void {
  if (host.instrumentation?.enabled && host.engine)
    host.emit('performance-report', host.engine.getPerformanceReport());
}

/** Executes detachSource for WarPivotGrid. */
export function closeDetachSource(host: PivotGridHost): void {
  host.loader?.cancel();
  host.unsubscribeStream?.();
  host.unsubscribeStream = undefined;
  host.stream?.dispose();
  host.stream = undefined;
  host.session?.dispose();
  host.session = undefined;
}

/** Creates the loader that fetches records and starts the first load. */
function createLoader(host: PivotGridHost, ds: NonNullable<PivotGridHost['dataSource']>): void {
  if (ds.load) {
    host.loader = new PivotLoader({
      load: ds.load,
      onStart: () => {
        host.loading = true;
        host.emit('load-start', {});
      },
      onLoaded: (records) => {
        host.provided = records;
        host.lastData = undefined;
        host.requestUpdate();
      },
      onError: (error) => host.emit('data-error', { error }),
      onEnd: (reason) => {
        host.loading = false;
        host.emit('load-end', { reason });
      },
    });
    void host.loader.load(ds.params);
  }
}

/** Creates the record stream and subscribes it to the source. */
function createStream(host: PivotGridHost, ds: NonNullable<PivotGridHost['dataSource']>): void {
  if (ds.stream && host.recordKey) {
    const s = ds.stream;
    host.stream = new PivotStream({
      recordKey: host.recordKey,
      ...(s.flushInterval === undefined
        ? {}
        : { flushInterval: s.flushInterval }),
      ...(s.maxBatchSize === undefined
        ? {}
        : { maxBatchSize: s.maxBatchSize }),
      ...(s.maxBuffer === undefined ? {} : { maxBuffer: s.maxBuffer }),
      ...(s.overflowPolicy === undefined
        ? {}
        : { overflowPolicy: s.overflowPolicy }),
      apply: (batch) => {
        const key = host.recordKey as string;
        const changes = streamToChanges(
          batch,
          key,
          (k) => host.engine?.hasKey(k) ?? false,
        );
        const res = host.engine?.applyChanges(changes);
        if (res && !res.applied)
          host.emit('data-error', { error: res.issues.join('; ') });
        else host.publish();
      },
      onStatus: (status) => host.emit('stream-status', status),
    });
    host.unsubscribeStream = s.subscribe((m) => host.stream?.push(m));
  }
}

/** Executes attachSource for WarPivotGrid. */
export function syncAttachSource(host: PivotGridHost): void {
  host.detachSource();
  const ds = host.dataSource;
  if (!ds) return;
  createLoader(host, ds);
  createStream(host, ds);
  if (ds.provider) void host.providerConnect();
}

/** Executes providerConnect for WarPivotGrid. */
export async function handleProviderConnect(host: PivotGridHost): Promise<void> {
  const ds = host.dataSource;
  if (!ds?.provider) return;
  const session = new PivotProviderSession(ds.provider);
  host.session = session;
  try {
    const caps = await session.connect();
    if (caps.cube) await host.cubeSelect(ds.cube);
    await host.providerLoad();
  } catch (error) {
    host.emit('provider-error', { error });
  }
}

/** Executes cubeSelect for WarPivotGrid. */
export async function handleCubeSelect(host: PivotGridHost, cube: string | undefined): Promise<void> {
  const provider = host.dataSource?.provider as CubeProvider | undefined;
  if (!provider?.getCubes || !cube) return;
  const meta = await provider.getCubeMetadata(cube);
  const previous = host.activeCube;
  host.cubeFieldList = cubeFields(meta);
  host.activeCube = cube;
  if (previous && previous !== cube) {
    host.rows = [];
    host.columns = [];
    host.values = [];
    host.overrides = { rows: new Map(), columns: new Map() };
    host.emit('state-reconciled', {
      reason: 'cube-changed',
      from: previous,
      to: cube,
    });
  }
}

/** Executes providerLoad for WarPivotGrid. */
export async function handleProviderLoad(host: PivotGridHost): Promise<void> {
  const session = host.session;
  if (!session) return;
  const id = ++host.seq;
  host.loading = true;
  try {
    const result = await loadProviderResult(session, host.currentLayout(), {
      rows: host.expandedKeys('rows'),
      columns: host.expandedKeys('columns'),
    });
    if (id === host.seq) host.result = host.post(result);
  } catch (error) {
    host.emit('provider-error', { error });
  } finally {
    if (id === host.seq) host.loading = false;
  }
}

/** Executes reload for WarPivotGrid. */
export function handleReload(host: PivotGridHost): Promise<void> {
  if (host.loader) return host.loader.reload();
  return host.dataSource?.provider ? host.providerLoad() : Promise.resolve();
}

/** Executes cancelLoad for WarPivotGrid. */
export function handleCancelLoad(host: PivotGridHost): void {
  host.loader?.cancel();
}

/** Executes pauseStream for WarPivotGrid. */
export function handlePauseStream(host: PivotGridHost): void {
  host.stream?.pause();
}

/** Executes resumeStream for WarPivotGrid. */
export function handleResumeStream(host: PivotGridHost): void {
  host.stream?.resume();
}

/** Executes flushStream for WarPivotGrid. */
export function handleFlushStream(host: PivotGridHost): void {
  host.stream?.flush();
}

/** Executes setData for WarPivotGrid. */
export function setData(host: PivotGridHost, records: readonly WarPivotGridRecord[], options: WarPivotGridPreserveState | undefined = host.preserveState,): void {
  const keep = options ? host.snapshotState(options) : undefined;
  host.lastData = records;
  host.data = records;
  host.bind(records, keep);
}

/** Executes reconcile for WarPivotGrid. */
export function syncReconcile(host: PivotGridHost, s: Snapshot): void {
  const result = host.engine?.compute();
  const droppedExpansion: string[] = [];
  const droppedFilters: string[] = [];
  if (s.o.expansion) {
    for (const axis of ['rows', 'columns'] as const) {
      const tree = axis === 'rows' ? result?.rowTree : result?.colTree;
      const exists = new Set<string>();
      const walk = (n: PivotAxisNode) => {
        exists.add(getMemberPathKey(n.path));
        n.children.forEach(walk);
      };
      if (tree) walk(tree);
      host.overrides[axis] = new Map();
      for (const [k, v] of s.columns && axis === 'columns'
        ? s.columns
        : s.rows)
        if (exists.has(k)) host.overrides[axis].set(k, v);
        else droppedExpansion.push(`${axis}:${k.replaceAll('\u0000', '/')}`);
    }
  } else host.overrides = { rows: new Map(), columns: new Map() };
  if (s.o.filters)
    droppedFilters.push(
      ...Object.keys(s.filters).filter((f) => !(f in (host.filters ?? {}))),
    );
  host.emit('state-reconciled', { droppedExpansion, droppedFilters });
  host.pendingScroll = { top: s.scrollTop, anchor: s.anchor };
}

/** Executes applyChanges for WarPivotGrid. */
export function applyChanges(host: PivotGridHost, changes: WarPivotGridChanges): WarPivotGridChangeResult {
  const res = host.engine?.applyChanges(changes) ?? {
    applied: false,
    issues: ['No data bound'],
    affectedCells: 0,
    durationMs: 0,
    strategy: 'incremental' as const,
  };
  if (res.applied) {
    host.publish();
    host.emit('cache-invalidate', {
      invalidated: res.affectedCells,
      strategy: res.strategy,
    });
  }
  return res;
}
