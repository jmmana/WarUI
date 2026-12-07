import { canonicalJson, sha256Hex } from './query-canonical.js';
import type { GridApi } from './create-grid.js';

/** Version of the A21 state envelope. State with a newer version is rejected atomically. */
export const stateSchemaVersion = 1;

export const stateSlices = ['columns', 'sort', 'filter', 'selection', 'expansion', 'viewport', 'grouping', 'aggregation', 'pivot', 'pinning', 'pagination'] as const;
export type StateSlice = (typeof stateSlices)[number];
/** Scroll position is persisted only when asked for, and never triggers change events unless includeScrollInEvents. */
const defaultSlices: readonly StateSlice[] = ['columns', 'sort', 'filter', 'selection', 'expansion', 'grouping', 'aggregation', 'pivot', 'pinning', 'pagination'];

export interface ColumnStateEntry { readonly id: string; readonly order: number; readonly width?: number; readonly hidden?: boolean; readonly flex?: number }
export type StateSelection = { readonly mode: 'some'; readonly ids: readonly string[] } | { readonly mode: 'all'; readonly except: readonly string[] };

/** Plain JSON: no functions, DOM nodes or cycles. */
export interface GridStateSnapshot {
  readonly meta: { readonly schemaVersion: number; readonly columnFingerprint: string; readonly appStateVersion?: number };
  readonly columns?: readonly ColumnStateEntry[];
  readonly sort?: readonly { readonly colId: string; readonly direction: 'asc' | 'desc' }[];
  readonly filter?: { readonly model: Readonly<Record<string, unknown>>; readonly quickFilterText?: string };
  readonly selection?: StateSelection;
  /** Group key paths (JSON-encoded) that are expanded. */
  readonly expansion?: readonly string[];
  /** The scroll slice: row anchor and offset (A21-F07). */
  readonly viewport?: { readonly anchorRowId?: string; readonly offset: number };
  /** Ordered column ids. Group expansion belongs to `expansion`. */
  readonly grouping?: readonly string[];
  /** Column id to registered aggregation function name, never a function reference. */
  readonly aggregation?: Readonly<Record<string, string>>;
  readonly pivot?: { readonly pivotColumns: readonly string[]; readonly valueColumns: readonly string[]; readonly pivotMode: boolean };
  readonly pinning?: { readonly columns: { readonly left: readonly string[]; readonly right: readonly string[] }; readonly rows?: { readonly top: readonly string[]; readonly bottom: readonly string[] } };
  readonly pagination?: { readonly pageIndex: number; readonly pageSize: number };
}

export type StateIssueCode =
  | 'UNKNOWN_AGGREGATION' | 'PIN_CONFLICT' | 'PIN_ROW_NEEDS_ROW_ID' | 'PAGE_CLAMPED' | 'REDACTED_FILTER' | 'SCHEMA_NEWER' | 'NOT_OBJECT' | 'UNKNOWN_COLUMN' | 'UNKNOWN_FILTER_COLUMN' | 'WIDTH_CLAMPED' | 'STALE_ROW_ID' | 'FINGERPRINT_MISMATCH' | 'INVALID_SLICE';
export interface StateIssue { readonly code: StateIssueCode; readonly slice?: StateSlice; readonly path: string; readonly message: string }
export interface RestoreReport {
  readonly applied: boolean;
  readonly slices: readonly StateSlice[];
  readonly issues: readonly StateIssue[];
  readonly staleIds: number;
}

/** Filter state lives outside the core grid, so it is bridged by two functions. The stored model is data, never a compiled predicate. */
export interface FilterBridge {
  getFilter(): { readonly model: Readonly<Record<string, unknown>>; readonly quickFilterText?: string };
  /** Called once per restore with the (already validated) filter state. */
  setFilter(filter: { readonly model: Readonly<Record<string, unknown>>; readonly quickFilterText?: string }): void;
}

export interface StateOptions { readonly include?: readonly StateSlice[]; readonly exclude?: readonly StateSlice[] }
export interface SetStateOptions extends StateOptions {
  readonly mode?: 'merge' | 'replace';
  readonly strict?: boolean;
  readonly suppressEvents?: boolean;
  readonly source?: StateChangeSource;
}

export type StateChangeSource = 'user' | 'api' | 'restore' | 'reset' | 'view';
export type PatchOp = { readonly op: 'add' | 'replace'; readonly path: string; readonly value: unknown } | { readonly op: 'remove'; readonly path: string };
export interface StateChangeEvent {
  readonly changedSlices: readonly StateSlice[];
  readonly diff: readonly PatchOp[];
  readonly source: StateChangeSource;
  readonly isDirty: boolean;
  readonly state: GridStateSnapshot;
}

/** Features the core grid does not own (aggregation names, pivot, pinning, pagination) are bridged by the application. */
export interface SliceBridge<T> {
  get(): T;
  set(value: T): void;
}
export interface StateBridges {
  /** `registered` lists the aggregation function names currently registered. */
  readonly aggregation?: SliceBridge<Readonly<Record<string, string>>> & { registered(): readonly string[] };
  readonly pivot?: SliceBridge<NonNullable<GridStateSnapshot['pivot']>>;
  readonly pinning?: SliceBridge<NonNullable<GridStateSnapshot['pinning']>>;
  /** `pageCount(pageSize)` lets restore clamp a page index beyond the last page. */
  readonly pagination?: SliceBridge<NonNullable<GridStateSnapshot['pagination']>> & { pageCount(pageSize: number): number };
}

export interface StateKitOptions {
  readonly bridges?: StateBridges;
  /** Row pinning needs stable ids: when false, the rows part is excluded and a development warning is logged. */
  readonly hasRowId?: boolean;
  readonly filter?: FilterBridge;
  readonly includeQuickFilter?: boolean;
  readonly includeScrollInEvents?: boolean;
  readonly appStateVersion?: number;
  readonly onStateRestored?: (report: RestoreReport) => void;
  readonly onStateRestoreWarning?: (issue: StateIssue) => void;
  readonly onStateVersionMismatch?: (found: number, supported: number) => void;
  readonly onStateChange?: (event: StateChangeEvent) => void;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const esc = (k: string) => k.replace(/~/g, '~0').replace(/\//g, '~1');

/** Deterministic serialization: lexicographic keys, no whitespace, set-like arrays sorted (selection ids, expansion), order-significant arrays kept (columns, sort). */
export function serializeState(state: GridStateSnapshot, options: { readonly omitDefaults?: boolean } = {}): string {
  const s: Record<string, unknown> = { ...state };
  if (state.selection) s.selection = state.selection.mode === 'some' ? { mode: 'some', ids: [...state.selection.ids].sort() } : { mode: 'all', except: [...state.selection.except].sort() };
  if (state.expansion) s.expansion = [...state.expansion].sort();
  if (options.omitDefaults) {
    if (state.sort?.length === 0) delete s.sort;
    if (state.expansion?.length === 0) delete s.expansion;
    if (state.selection?.mode === 'some' && state.selection.ids.length === 0) delete s.selection;
    if (state.filter && Object.keys(state.filter.model).length === 0 && !state.filter.quickFilterText) delete s.filter;
  }
  return canonicalJson(s);
}
export const getStateHash = (state: GridStateSnapshot): string => sha256Hex(serializeState(state));
export const stateEquals = (a: GridStateSnapshot, b: GridStateSnapshot): boolean => serializeState(a) === serializeState(b);

/** Fingerprint of column ids only: changes when ids are added, removed or renamed, never for label changes. */
export const columnFingerprint = (ids: readonly string[]): string => sha256Hex(canonicalJson([...ids].sort())).slice(0, 16);

function diffJson(a: unknown, b: unknown, path: string, out: PatchOp[]): void {
  if (canonicalJson(a) === canonicalJson(b)) return;
  if (isRecord(a) && isRecord(b)) {
    for (const k of Object.keys(a)) if (!(k in b)) out.push({ op: 'remove', path: `${path}/${esc(k)}` });
    for (const k of Object.keys(b)) if (!(k in a)) out.push({ op: 'add', path: `${path}/${esc(k)}`, value: b[k] }); else diffJson(a[k], b[k], `${path}/${esc(k)}`, out);
    return;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) { a.forEach((x, i) => diffJson(x, b[i], `${path}/${i}`, out)); return; }
  out.push({ op: 'replace', path, value: b });
}
export function diffState(prev: GridStateSnapshot, next: GridStateSnapshot): PatchOp[] {
  const out: PatchOp[] = [];
  diffJson(JSON.parse(serializeState(prev)), JSON.parse(serializeState(next)), '', out);
  return out;
}

export interface StateKit {
  getState(options?: StateOptions): GridStateSnapshot;
  setState(input: unknown, options?: SetStateOptions): RestoreReport;
  validateState(input: unknown, options?: StateOptions): RestoreReport;
  resetState(options?: StateOptions): RestoreReport;
  isStateDirty(): boolean;
  setBaselineState(state?: GridStateSnapshot): void;
  dispose(): void;
}

export function createStateKit<TRow extends object>(grid: GridApi<TRow>, options: StateKitOptions = {}): StateKit {
  const pick = (o?: StateOptions): readonly StateSlice[] => {
    const base = o?.include ?? defaultSlices;
    return base.filter((s) => !o?.exclude?.includes(s));
  };
  const ids = () => grid.getColumns().map((c) => c.id);
  const filterBridge = options.filter;

  const getState = (o?: StateOptions): GridStateSnapshot => {
    const slices = pick(o);
    const base = grid.exportState({ include: ['columns', 'query', 'selection', 'viewport', 'expandedGroups'] });
    const defs = new Map(grid.getColumns().map((c) => [c.id, c as { flex?: number }]));
    const out: Record<string, unknown> = {
      meta: { schemaVersion: stateSchemaVersion, columnFingerprint: columnFingerprint(ids()), ...(options.appStateVersion !== undefined && { appStateVersion: options.appStateVersion }) },
    };
    if (slices.includes('columns'))
      out.columns = (base.columns ?? []).map((c, order) => ({ id: c.id, order, ...(c.width !== undefined && { width: c.width }), ...(c.hidden !== undefined && { hidden: c.hidden }), ...(defs.get(c.id)?.flex !== undefined && { flex: defs.get(c.id)?.flex }) }));
    if (slices.includes('sort')) out.sort = (base.query?.sort ?? []).map((s) => ({ colId: s.columnId, direction: s.direction }));
    if (slices.includes('filter') && filterBridge) {
      const f = filterBridge.getFilter();
      out.filter = { model: clone(f.model), ...(options.includeQuickFilter && f.quickFilterText ? { quickFilterText: f.quickFilterText } : {}) };
    }
    if (slices.includes('selection') && base.selection)
      out.selection = base.selection.inclusive ? { mode: 'some', ids: [...base.selection.ids] } : { mode: 'all', except: [...base.selection.ids] };
    if (slices.includes('expansion')) out.expansion = [...(base.expandedGroups ?? [])];
    if (slices.includes('viewport') && base.viewport) out.viewport = clone(base.viewport);
    if (slices.includes('grouping')) out.grouping = [...grid.getGroupBy()];
    const b = options.bridges;
    if (slices.includes('aggregation') && b?.aggregation) out.aggregation = { ...b.aggregation.get() };
    if (slices.includes('pivot') && b?.pivot) out.pivot = clone(b.pivot.get());
    if (slices.includes('pagination') && b?.pagination) out.pagination = { ...b.pagination.get() };
    if (slices.includes('pinning') && b?.pinning) {
      const p = clone(b.pinning.get());
      if (options.hasRowId === false && p.rows) {
        delete (p as { rows?: unknown }).rows;
        // eslint-disable-next-line no-console
        console.warn('[warui] row pinning is excluded from state: configure getRowId to persist it');
      }
      out.pinning = p;
    }
    return clone(out) as unknown as GridStateSnapshot;
  };

  const validate = (input: unknown, o?: StateOptions): { report: RestoreReport; state: GridStateSnapshot | undefined } => {
    const issues: StateIssue[] = [];
    const add = (code: StateIssueCode, path: string, message: string, slice?: StateSlice) => issues.push({ code, path, message, ...(slice && { slice }) });
    if (!isRecord(input)) { add('NOT_OBJECT', '', 'state must be an object'); return { report: { applied: false, slices: [], issues, staleIds: 0 }, state: undefined }; }
    // State without an envelope is legacy version 0.
    const meta = isRecord(input.meta) ? input.meta : { schemaVersion: 0 };
    const version = typeof meta.schemaVersion === 'number' ? meta.schemaVersion : 0;
    if (version > stateSchemaVersion) {
      add('SCHEMA_NEWER', '/meta/schemaVersion', `schema version ${version} is newer than supported ${stateSchemaVersion}`);
      return { report: { applied: false, slices: [], issues, staleIds: 0 }, state: undefined };
    }
    const state = clone(input);
    const known = new Set(ids());
    const slices = pick(o).filter((s) => state[s] !== undefined);
    if (typeof meta.columnFingerprint === 'string' && meta.columnFingerprint !== columnFingerprint([...known])) add('FINGERPRINT_MISMATCH', '/meta/columnFingerprint', 'column ids changed since the state was saved');
    const defs = new Map(grid.getColumns().map((c) => [c.id, c as { minWidth?: number; maxWidth?: number }]));
    if (Array.isArray(state.columns)) {
      const kept: ColumnStateEntry[] = [];
      (state.columns as ColumnStateEntry[]).forEach((c, i) => {
        if (!known.has(c.id)) { add('UNKNOWN_COLUMN', `/columns/${i}`, `column "${c.id}" no longer exists`, 'columns'); return; }
        let width = c.width;
        const d = defs.get(c.id);
        if (width !== undefined && d) {
          const clamped = Math.min(d.maxWidth ?? Infinity, Math.max(d.minWidth ?? 0, width));
          if (clamped !== width) { add('WIDTH_CLAMPED', `/columns/${i}/width`, `width ${width} clamped to ${clamped}`, 'columns'); width = clamped; }
        }
        kept.push({ ...c, ...(width !== undefined && { width }) });
      });
      state.columns = kept;
    }
    if (Array.isArray(state.sort)) {
      state.sort = (state.sort as { colId: string }[]).filter((s, i) => known.has(s.colId) || (add('UNKNOWN_COLUMN', `/sort/${i}`, `sort column "${s.colId}" no longer exists`, 'sort'), false));
    }
    if (isRecord(state.filter) && isRecord(state.filter.model)) {
      const model: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(state.filter.model)) if (known.has(k)) model[k] = v; else add('UNKNOWN_FILTER_COLUMN', `/filter/model/${esc(k)}`, `filter on unknown column "${k}" dropped`, 'filter');
      state.filter = { ...state.filter, model };
    }
    if (Array.isArray(state.grouping)) state.grouping = (state.grouping as string[]).filter((g, i) => known.has(g) || (add('UNKNOWN_COLUMN', `/grouping/${i}`, `group column "${g}" no longer exists`, 'grouping'), false));
    const bridges = options.bridges;
    if (isRecord(state.aggregation)) {
      const registered = new Set(bridges?.aggregation?.registered() ?? []);
      const agg: Record<string, string> = {};
      for (const [col, fn] of Object.entries(state.aggregation as Record<string, string>)) {
        if (!known.has(col)) { add('UNKNOWN_COLUMN', `/aggregation/${esc(col)}`, `aggregation column "${col}" no longer exists`, 'aggregation'); continue; }
        if (!registered.has(fn)) { add('UNKNOWN_AGGREGATION', `/aggregation/${esc(col)}`, `aggregation "${fn}" is not registered; the column default is used`, 'aggregation'); continue; }
        agg[col] = fn;
      }
      state.aggregation = agg;
    }
    if (isRecord(state.pivot)) {
      const pv = state.pivot as { pivotColumns: string[]; valueColumns: string[]; pivotMode: boolean };
      state.pivot = { pivotMode: !!pv.pivotMode, pivotColumns: (pv.pivotColumns ?? []).filter((c) => known.has(c)), valueColumns: (pv.valueColumns ?? []).filter((c) => known.has(c)) };
    }
    if (isRecord(state.pinning)) {
      const pin = state.pinning as { columns?: { left?: string[]; right?: string[] }; rows?: { top?: string[]; bottom?: string[] } };
      const left = (pin.columns?.left ?? []).filter((c) => known.has(c));
      const right = (pin.columns?.right ?? []).filter((c) => known.has(c) && !left.includes(c) || (known.has(c) && (add('PIN_CONFLICT', '/pinning/columns', `column "${c}" is pinned to both sides; left wins`, 'pinning'), false)));
      const next: { columns: { left: string[]; right: string[] }; rows?: { top: string[]; bottom: string[] } } = { columns: { left, right } };
      if (pin.rows) {
        if (options.hasRowId === false) add('PIN_ROW_NEEDS_ROW_ID', '/pinning/rows', 'row pinning needs getRowId; ignored', 'pinning');
        else {
          const alive = (list: string[] = []) => list.filter((id) => grid.getRowById(String(id)) !== undefined);
          const top = alive(pin.rows.top);
          const bottom = alive(pin.rows.bottom);
          const dropped = (pin.rows.top?.length ?? 0) + (pin.rows.bottom?.length ?? 0) - top.length - bottom.length;
          if (dropped) add('STALE_ROW_ID', '/pinning/rows', `${dropped} stale pinned row ids dropped`, 'pinning');
          next.rows = { top, bottom };
        }
      }
      state.pinning = next;
    }
    if (isRecord(state.pagination) && bridges?.pagination) {
      const pg = state.pagination as { pageIndex: number; pageSize: number };
      const last = Math.max(0, bridges.pagination.pageCount(pg.pageSize) - 1);
      if (pg.pageIndex > last) { add('PAGE_CLAMPED', '/pagination/pageIndex', `page ${pg.pageIndex} clamped to ${last}`, 'pagination'); state.pagination = { ...pg, pageIndex: last }; }
    }
    if (isRecord(state.filter) && isRecord(state.filter.model) && JSON.stringify(state.filter.model).includes('"[redacted]"')) {
      const model: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(state.filter.model)) if (JSON.stringify(v).includes('"[redacted]"')) add('REDACTED_FILTER', `/filter/model/${esc(k)}`, `filter on "${k}" was redacted and is not applied`, 'filter'); else model[k] = v;
      state.filter = { ...state.filter, model };
    }
    let stale = 0;
    if (isRecord(state.selection)) {
      const sel = state.selection as { mode: string; ids?: string[]; except?: string[] };
      const list = sel.mode === 'some' ? sel.ids ?? [] : sel.except ?? [];
      stale = list.filter((id) => grid.getRowById(String(id)) === undefined).length;
      if (stale) add('STALE_ROW_ID', '/selection', `${stale} ids no longer exist and are ignored`, 'selection');
    }
    return { report: { applied: true, slices, issues, staleIds: stale }, state: state as unknown as GridStateSnapshot };
  };

  let baseline = getState();
  const initial = getState({ include: stateSlices });
  let silenced = 0;
  let pendingSource: StateChangeSource = 'user';
  let last = getState();
  let scheduled = false;

  const emit = () => {
    scheduled = false;
    const slices = options.includeScrollInEvents ? stateSlices : defaultSlices;
    const next = getState({ include: slices });
    const prev = last;
    if (stateEquals(prev, next)) return;
    const changed = slices.filter((s) => canonicalJson((prev as unknown as Record<string, unknown>)[s] ?? null) !== canonicalJson((next as unknown as Record<string, unknown>)[s] ?? null));
    last = next;
    if (silenced > 0) return;
    options.onStateChange?.({ changedSlices: changed, diff: diffState(prev, next), source: pendingSource, isDirty: !stateEquals(next, baseline), state: next });
    pendingSource = 'user';
  };
  // Changes made in the same task are coalesced into one event.
  const stop = grid.subscribe((s) => s.version, () => { if (!scheduled) { scheduled = true; queueMicrotask(emit); } });

  const apply = (state: GridStateSnapshot, slices: readonly StateSlice[]): void => {
    const current = getState({ include: stateSlices });
    if (stateEquals(current, { ...current, ...pickSlices(state, slices) })) return; // round trip: zero change, no refetch
    grid.batch(() => {
      const persisted: Record<string, unknown> = { version: 2 };
      if (slices.includes('columns') && state.columns) persisted.columns = [...state.columns].sort((a, b) => a.order - b.order).map((c) => ({ id: c.id, ...(c.width !== undefined && { width: c.width }), ...(c.hidden !== undefined && { hidden: c.hidden }) }));
      if (slices.includes('sort') && state.sort) persisted.query = { sort: state.sort.map((s) => ({ columnId: s.colId, direction: s.direction })) };
      if (slices.includes('selection') && state.selection) persisted.selection = state.selection.mode === 'some' ? { inclusive: true, ids: state.selection.ids } : { inclusive: false, ids: state.selection.except };
      if (slices.includes('expansion') && state.expansion) persisted.expandedGroups = state.expansion;
      if (slices.includes('viewport') && state.viewport) persisted.viewport = state.viewport;
      if (Object.keys(persisted).length > 1) grid.importState(persisted as never, { include: ['columns', 'query', 'selection', 'viewport', 'expandedGroups'] });
      if (slices.includes('filter') && state.filter && filterBridge) filterBridge.setFilter(state.filter);
      if (slices.includes('grouping') && state.grouping) grid.setGroupBy(state.grouping);
      const b = options.bridges;
      if (slices.includes('aggregation') && state.aggregation && b?.aggregation) b.aggregation.set(state.aggregation);
      if (slices.includes('pivot') && state.pivot && b?.pivot) b.pivot.set(state.pivot);
      if (slices.includes('pinning') && state.pinning && b?.pinning) b.pinning.set(state.pinning);
      if (slices.includes('pagination') && state.pagination && b?.pagination) b.pagination.set(state.pagination);
    });
  };
  const pickSlices = (state: GridStateSnapshot, slices: readonly StateSlice[]) => Object.fromEntries(slices.filter((s) => s in state).map((s) => [s, (state as unknown as Record<string, unknown>)[s]]));

  const run = (input: unknown, o: SetStateOptions = {}): RestoreReport => {
    const { report, state } = validate(input, o);
    for (const issue of report.issues) options.onStateRestoreWarning?.(issue);
    const version = isRecord(input) && isRecord(input.meta) && typeof input.meta.schemaVersion === 'number' ? input.meta.schemaVersion : 0;
    if (version > stateSchemaVersion) options.onStateVersionMismatch?.(version, stateSchemaVersion);
    let result = report;
    if (!state || (o.strict && report.issues.length > 0)) result = { ...report, applied: false };
    else {
      if (o.suppressEvents) silenced += 1;
      pendingSource = o.source ?? 'restore';
      try {
        const slices = pick(o);
        const present = slices.filter((s) => (state as unknown as Record<string, unknown>)[s] !== undefined);
        apply(state, present);
        if (o.mode === 'replace') {
          const rest = stateSlices.filter((s) => !slices.includes(s));
          apply(initial, rest);
        }
      } finally {
        if (o.suppressEvents) queueMicrotask(() => { silenced -= 1; last = getState(); });
      }
    }
    queueMicrotask(() => options.onStateRestored?.(result));
    return result;
  };

  return {
    getState,
    setState: (input, o) => run(input, o),
    validateState: (input, o) => validate(input, o).report,
    resetState: (o) => run(initial, { ...o, mode: 'merge', source: 'reset' }),
    isStateDirty: () => !stateEquals(getState(), baseline),
    setBaselineState(state) { baseline = state ?? getState(); },
    dispose: () => stop(),
  };
}
