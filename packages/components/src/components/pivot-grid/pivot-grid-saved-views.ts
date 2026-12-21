import type { PivotGridHost } from './pivot-grid-host.js';
import { STATE_COMPONENT, STATE_SCHEMA_VERSION, clone, envelope, isStateEnvelope, migrateState, newViewId, pickSlices, sortViews, uniqueName } from './pivot-state.js';
import type { WarPivotGridStateSlice, WarPivotGridView, WarPivotGridViewBundle } from './pivot-state.js';

type ImportCounts = { added: number; skipped: number; overwritten: number; failed: number };

const FAILED_PARSE = Symbol('failed-parse');

/** Parses a Blob or JSON string into raw bundle data, or marks failure. */
async function parseViewSource(source: unknown): Promise<unknown> {
  try {
    if (typeof Blob !== 'undefined' && source instanceof Blob)
      return JSON.parse(await source.text());
    if (typeof source === 'string') return JSON.parse(source);
  } catch {
    return FAILED_PARSE;
  }
  return source;
}

/** Merges one imported view into the list following the conflict policy. */
function applyImportedView(host: PivotGridHost, v: WarPivotGridView, policy: 'rename' | 'skip' | 'overwrite', counts: ImportCounts): void {
  if (!v?.name || !isStateEnvelope(v.state)) throw new Error('bad view');
  const migrated = migrateState(v.state).envelope;
  const same = host.viewList.find((x) => x.name === v.name);
  if (same && policy === 'skip') {
    counts.skipped++;
    return;
  }
  if (same && policy === 'overwrite') {
    Object.assign(same, {
      state: migrated,
      updatedAt: new Date().toISOString(),
    });
    counts.overwritten++;
    return;
  }
  const name = same
    ? uniqueName(
        v.name,
        host.viewList.map((x) => x.name),
      )
    : v.name;
  host.viewList.push({
    ...v,
    id: newViewId(),
    name,
    order: host.viewList.length,
    state: migrated,
  });
  counts.added++;
}

/** Executes importViews for WarPivotGrid. */
export async function handleImportViews(host: PivotGridHost, source: unknown, options: { onConflict?: 'rename' | 'skip' | 'overwrite' } = {},): Promise<{ added: number; skipped: number; overwritten: number; failed: number; }> {
  const counts = { added: 0, skipped: 0, overwritten: 0, failed: 0 };
  const raw = await parseViewSource(source);
  if (raw === FAILED_PARSE) {
    counts.failed++;
    host.emit('views-imported', counts);
    return counts;
  }
  const list = (raw as WarPivotGridViewBundle | undefined)?.views ?? [];
  for (const v of list) {
    try {
      applyImportedView(host, v, options.onConflict ?? 'rename', counts);
    } catch {
      counts.failed++;
    }
  }
  host.persistViews();
  host.emit('views-changed', { views: host.listViews() });
  host.emit('views-imported', counts);
  host.requestUpdate();
  return counts;
}

/** Executes revertToActiveView for WarPivotGrid. */
export function handleRevertToActiveView(host: PivotGridHost): boolean {
  const saved = host.activePayload();
  if (!saved) return false;
  host.flushState();
  host.stateHistory.record(host.getStatePayload(), 'Revert', 'revert');
  host.setState(saved, { source: 'view', label: 'Revert' });
  host.emitHistory();
  return true;
}

/** Executes persistViews for WarPivotGrid. */
export function handlePersistViews(host: PivotGridHost): void {
  const adapter = host.storage();
  if (adapter)
    host.queueSave(
      {
        schemaVersion: STATE_SCHEMA_VERSION,
        component: `${STATE_COMPONENT}Views`,
        createdAt: new Date().toISOString(),
        payload: {
          extensions: {
            views: host.viewList,
            defaultViewId: host.defaultViewId,
          },
        },
      },
      ':views',
    );
  if (
    host.stateOptions?.persistence?.crossTab &&
    host.stateOptions.persistence.crossTab !== 'off'
  )
    host.tabPost({ kind: 'views', views: host.viewList });
}

/** Executes listViews for WarPivotGrid. */
export function handleListViews(host: PivotGridHost): WarPivotGridView[] {
  return sortViews(host.viewList).map(
    (v) =>
      ({ ...v, isDefault: v.id === host.defaultViewId }) as WarPivotGridView,
  );
}

/** Executes getActiveViewId for WarPivotGrid. */
export function getActiveViewId(host: PivotGridHost): string | undefined {
  return host.activeViewId;
}

/** Executes saveView for WarPivotGrid. */
export function handleSaveView(host: PivotGridHost, name: string, options: { id?: string; include?: readonly WarPivotGridStateSlice[] } = {},): WarPivotGridView {
  const now = new Date().toISOString();
  const existing = options.id
    ? host.viewList.find((v) => v.id === options.id)
    : undefined;
  const env = envelope(
    pickSlices(host.getStatePayload(), options.include),
    host.stateOptions?.stateAppTag,
  );
  let view: WarPivotGridView;
  if (existing) {
    view = Object.assign(existing, { name, updatedAt: now, state: env });
  } else {
    view = {
      id: newViewId(),
      name,
      order: host.viewList.length,
      createdAt: now,
      updatedAt: now,
      state: env,
    };
    host.viewList.push(view);
  }
  host.activeViewId = view.id;
  host.dirtyNow = false;
  host.persistViews();
  host.emit('views-changed', { views: host.listViews() });
  host.emit('active-view-changed', { id: view.id });
  host.requestUpdate();
  return view;
}

/** Executes loadView for WarPivotGrid. */
export function loadView(host: PivotGridHost, id: string): boolean {
  const v = host.viewList.find((x) => x.id === id);
  if (!v) return false;
  if (host.stateOptions?.views?.confirmOnSwitchWhenDirty && host.isDirty()) {
    const go = host.emit(
      'view-switch-confirm',
      { from: host.activeViewId, to: id, slices: host.getDirtySlices() },
      { cancelable: true },
    );
    if (!go) return false;
  }
  host.setState(v.state, { source: 'view', label: `View ${v.name}` });
  host.activeViewId = id;
  host.dirtyNow = host.isDirty();
  host.emit('active-view-changed', { id });
  host.requestUpdate();
  return true;
}

/** Executes renameView for WarPivotGrid. */
export function handleRenameView(host: PivotGridHost, id: string, name: string): boolean {
  const v = host.viewList.find((x) => x.id === id);
  if (!v) return false;
  v.name = name;
  v.updatedAt = new Date().toISOString();
  host.persistViews();
  host.emit('views-changed', { views: host.listViews() });
  host.requestUpdate();
  return true;
}

/** Executes deleteView for WarPivotGrid. */
export function handleDeleteView(host: PivotGridHost, id: string): boolean {
  const at = host.viewList.findIndex((x) => x.id === id);
  if (at < 0) return false;
  host.viewList.splice(at, 1);
  if (host.defaultViewId === id) host.defaultViewId = undefined;
  if (host.activeViewId === id) {
    host.activeViewId = undefined;
    host.emit('active-view-changed', { id: undefined });
  }
  host.persistViews();
  host.emit('views-changed', { views: host.listViews() });
  host.requestUpdate();
  return true;
}

/** Executes setDefaultView for WarPivotGrid. */
export function setDefaultView(host: PivotGridHost, id: string | undefined): boolean {
  if (id !== undefined && !host.viewList.some((v) => v.id === id))
    return false;
  host.defaultViewId = id;
  host.persistViews();
  host.emit('views-changed', { views: host.listViews() });
  return true;
}

/** Executes getDefaultViewId for WarPivotGrid. */
export function getDefaultViewId(host: PivotGridHost): string | undefined {
  return host.defaultViewId;
}

/** Executes resetState for WarPivotGrid. */
export function handleResetState(host: PivotGridHost, options: { target?: 'initial' | 'defaultView' } = {}): void {
  const dv = host.viewList.find((v) => v.id === host.defaultViewId);
  const useView = (options.target ?? 'defaultView') === 'defaultView' && dv;
  const target = useView
    ? dv.state
    : (host.stateOptions?.initialState ?? host.stateInitial ?? {});
  host.flushState();
  host.stateHistory.record(host.getStatePayload(), 'Reset', 'reset');
  host.setState(target, { source: 'restore', label: 'Reset' });
  host.emitHistory();
  host.activeViewId = useView ? dv.id : undefined;
}

/** Executes exportViews for WarPivotGrid. */
export function formatExportViews(host: PivotGridHost, ids?: readonly string[]): WarPivotGridViewBundle {
  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    component: `${STATE_COMPONENT}Views`,
    views: clone(host.viewList.filter((v) => !ids || ids.includes(v.id))),
  };
}

/** Executes scrollCellIntoView for WarPivotGrid. */
export function handleScrollCellIntoView(host: PivotGridHost, row: number, col: number): void {
  host.a11yCtl.scrollCellIntoView(row, col);
}
