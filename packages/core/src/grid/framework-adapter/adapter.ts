import {
  createGrid,
  type ColumnDef,
  type GridApi,
  type GridOptions,
} from '../create-grid.js';
import type { RenderFrame } from '../renderer.js';
import type { GridSort, Unsubscribe } from '../state.js';
import {
  createGridView,
  type GridAdapterView,
  type GridView,
} from './dom-view.js';

/**
 * Props every framework adapter accepts (GRID-A01-F27). Adapters map their
 * framework props onto these keys and never implement grid behaviour.
 */
export interface GridAdapterProps<TRow extends object> {
  readonly rows: readonly TRow[];
  readonly columns: readonly ColumnDef<TRow>[];
  /** Structural: a new function rebuilds the core. */
  readonly getRowId?: (row: TRow, index: number) => string | number;
  readonly sort?: readonly GridSort[];
  readonly pageSize?: number;
  readonly pageIndex?: number;
  /** Structural. `none` keeps rows unselectable from the keyboard and pointer. */
  readonly selectionMode?: 'none' | 'single' | 'multi';
  readonly selection?: readonly string[];
  /** Accessible name of the grid. Defaults to "Data grid". */
  readonly label?: string;
}

export type GridAdapterPatch<TRow extends object> = {
  -readonly [K in keyof GridAdapterProps<TRow>]?:
    GridAdapterProps<TRow>[K] | undefined;
};

type Key = keyof GridAdapterProps<object>;
const KEYS: readonly Key[] = [
  'rows',
  'columns',
  'getRowId',
  'sort',
  'pageSize',
  'pageIndex',
  'selectionMode',
  'selection',
  'label',
];
/** Keys that cannot change on a live core; a change rebuilds it with state carried over. */
export const STRUCTURAL_PROPS: readonly Key[] = [
  'columns',
  'getRowId',
  'selectionMode',
];

const shallowEqual = (a: object, b: object): boolean => {
  const left = Object.keys(a);
  if (left.length !== Object.keys(b).length) return false;
  return left.every((key) =>
    Object.is(
      (a as Record<string, unknown>)[key],
      (b as Record<string, unknown>)[key],
    ),
  );
};
const listEqual = (
  a: readonly object[] | undefined,
  b: readonly object[] | undefined,
): boolean =>
  a === b ||
  (!!a &&
    !!b &&
    a.length === b.length &&
    a.every((item, index) => shallowEqual(item, b[index] as object)));
const idsEqual = (
  a: readonly string[] | undefined,
  b: readonly string[] | undefined,
): boolean =>
  a === b ||
  (!!a &&
    !!b &&
    a.length === b.length &&
    a.every((id, index) => id === b[index]));

/**
 * Minimal diff between two prop objects. Documented rules:
 * - `rows` and `getRowId` compare by reference (immutable data).
 * - `columns` and `sort` compare item by item with a shallow key compare, so
 *   inline literals re-created on every render produce no patch.
 * - `selection` compares ids in order; scalars use `Object.is`.
 * - A key that disappears is patched to `undefined` (its default).
 */
export function diffGridProps<TRow extends object>(
  previous: GridAdapterProps<TRow>,
  next: GridAdapterProps<TRow>,
): GridAdapterPatch<TRow> {
  const patch: Record<string, unknown> = {};
  for (const key of KEYS) {
    const a = previous[key];
    const b = next[key];
    const same =
      key === 'columns' || key === 'sort'
        ? listEqual(a as readonly object[], b as readonly object[])
        : key === 'selection'
          ? idsEqual(a as readonly string[], b as readonly string[])
          : Object.is(a, b);
    if (!same) patch[key] = b;
  }
  return patch;
}

export interface GridAdapterStats {
  readonly coresCreated: number;
  readonly coresDisposed: number;
  readonly patches: number;
}

export interface GridAdapter<TRow extends object> {
  /** The live headless core. Created on first use; throws after dispose. */
  getApi(this: void): GridApi<TRow>;
  /** Serialisable snapshot of what the view shows. Same object until it changes. */
  getView(this: void): GridAdapterView;
  /** Notified after each rendered change; framework bindings feed their reactivity from it. */
  subscribe(this: void, listener: (view: GridAdapterView) => void): Unsubscribe;
  /** Diffs the props against the last ones and applies the minimal patch. */
  update(props: GridAdapterProps<TRow>): GridAdapterPatch<TRow>;
  /** Applies a patch to the core in one batch. */
  setOptions(patch: GridAdapterPatch<TRow>): void;
  getLastPatch(): GridAdapterPatch<TRow> | undefined;
  /** Renders into the container. A pending disposal is cancelled. */
  attach(container: HTMLElement): Promise<void>;
  /** Schedules disposal for the next microtask unless `attach` runs first. */
  detach(): void;
  /** Pauses (false) or resumes (true) listener notifications, for keep-alive caches. */
  setActive(active: boolean): void;
  /** Resolves once the view shows the latest core state. */
  settled(): Promise<void>;
  isDisposed(): boolean;
  dispose(): void;
  getStats(): GridAdapterStats;
}

export interface GridAdapterOptions<TRow extends object> {
  /** Called with every non-empty patch, after it is applied. */
  readonly onPatch?: (patch: GridAdapterPatch<TRow>) => void;
}

const tick = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });

/**
 * The single framework-independent kernel behind every WarGrid adapter. It
 * owns the core, the prop-to-option diff, the reference DOM view and the
 * deferred disposal that makes double mounts and DOM moves safe.
 */
export function createGridAdapter<TRow extends object>(
  initial: GridAdapterProps<TRow>,
  options: GridAdapterOptions<TRow> = {},
): GridAdapter<TRow> {
  let props = initial;
  let api: GridApi<TRow> | undefined;
  let view: GridView | undefined;
  let container: HTMLElement | undefined;
  let attaching: Promise<void> | undefined;
  let snapshot: GridAdapterView = emptyView(props);
  let renderedVersion = -1;
  let disposed = false;
  let active = true;
  let dirty = false;
  let pendingDisposal = false;
  let lastPatch: GridAdapterPatch<TRow> | undefined;
  const stats = { coresCreated: 0, coresDisposed: 0, patches: 0 };
  const listeners = new Set<(view: GridAdapterView) => void>();

  const alive = () => {
    if (disposed) throw new Error('The grid adapter is disposed.');
  };
  const notify = () => {
    if (!active) {
      dirty = true;
      return;
    }
    dirty = false;
    for (const listener of [...listeners]) listener(snapshot);
  };

  const coreOptions = (): GridOptions<TRow> => ({
    rows: props.rows,
    columns: props.columns,
    batching: 'sync',
    ...(props.getRowId && { getRowId: props.getRowId }),
    selection: { mode: props.selectionMode === 'multi' ? 'multi' : 'single' },
    pipeline: {
      ...(props.pageSize !== undefined && { pageSize: props.pageSize }),
      ...(props.pageIndex !== undefined && { pageIndex: props.pageIndex }),
    },
  });

  const create = (): GridApi<TRow> => {
    const core = createGrid(coreOptions());
    stats.coresCreated++;
    core.onDispose(() => void stats.coresDisposed++);
    core.batch(() => {
      if (props.sort) core.setSort(props.sort);
      if (props.selection) core.setSelection(props.selection);
    });
    return core;
  };

  const ensure = (): GridApi<TRow> => {
    alive();
    api ??= create();
    return api;
  };

  const onFrame = (frame: RenderFrame, next: GridAdapterView) => {
    renderedVersion = frame.version;
    snapshot = next;
    notify();
  };

  const mountView = (core: GridApi<TRow>, target: HTMLElement) => {
    view = createGridView(core, target, {
      label: () => props.label ?? 'Data grid',
      selectionMode: () => props.selectionMode ?? 'single',
      onFrame,
    });
    attaching = core.attachRenderer(view.renderer);
    return attaching;
  };

  const rebuild = () => {
    const old = api;
    if (!old) return;
    // Uncontrolled sort and selection survive the rebuild; controlled props win below.
    const saved = old.exportState({ include: ['query', 'selection'] });
    const target = container;
    view?.destroy();
    view = undefined;
    old.dispose();
    api = create();
    const core = api;
    core.batch(() => {
      core.importState(saved, {
        include: [
          ...(props.sort ? [] : (['query'] as const)),
          ...(props.selection ? [] : (['selection'] as const)),
        ],
      });
    });
    if (target) void mountView(core, target);
  };

  const apply = (patch: GridAdapterPatch<TRow>) => {
    const keys = Object.keys(patch) as Key[];
    if (!keys.length || !api) return;
    if (keys.some((key) => STRUCTURAL_PROPS.includes(key))) {
      rebuild();
      return;
    }
    const core = api;
    core.batch(() => {
      if ('rows' in patch) core.setRows(props.rows);
      if ('sort' in patch) core.setSort(props.sort ?? []);
      if ('pageSize' in patch || 'pageIndex' in patch) {
        const { filterText, groupColumn, filter, groupBy } =
          core.getState().query.pipeline;
        core.setPipeline({
          ...(filterText && { filterText }),
          ...(groupColumn !== undefined && { groupColumn }),
          ...(filter && { filter }),
          ...(groupBy && { groupBy }),
          ...(props.pageSize !== undefined && { pageSize: props.pageSize }),
          ...(props.pageIndex !== undefined && { pageIndex: props.pageIndex }),
        });
      }
      if ('selection' in patch) core.setSelection(props.selection ?? []);
    });
    if ('label' in patch) view?.refresh();
  };

  const adapter: GridAdapter<TRow> = {
    getApi: ensure,
    getView: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    update(next) {
      alive();
      const patch = diffGridProps(props, next);
      props = next;
      if (Object.keys(patch).length) adapter.setOptions(patch);
      else if (!api) snapshot = emptyView(props);
      return patch;
    },
    setOptions(patch) {
      alive();
      props = { ...props, ...patch };
      lastPatch = patch;
      stats.patches++;
      apply(patch);
      options.onPatch?.(patch);
    },
    getLastPatch: () => lastPatch,
    attach(target) {
      alive();
      pendingDisposal = false;
      const core = ensure();
      if (container === target && view) return attaching ?? Promise.resolve();
      view?.destroy();
      container = target;
      return mountView(core, target);
    },
    detach() {
      if (disposed || pendingDisposal) return;
      pendingDisposal = true;
      queueMicrotask(() => {
        if (pendingDisposal) adapter.dispose();
      });
    },
    setActive(next) {
      active = next;
      if (active && dirty) notify();
    },
    async settled() {
      for (let i = 0; i < 100; i++) {
        if (!api || !view || disposed) return;
        await attaching;
        if (renderedVersion === api.getState().version && view.isRendered())
          return;
        await tick();
      }
    },
    isDisposed: () => disposed,
    dispose() {
      if (disposed) return;
      disposed = true;
      pendingDisposal = false;
      view?.destroy();
      view = undefined;
      api?.dispose();
      api = undefined;
      container = undefined;
      listeners.clear();
    },
    getStats: () => ({ ...stats }),
  };
  return adapter;
}

function emptyView<TRow extends object>(
  props: GridAdapterProps<TRow>,
): GridAdapterView {
  return {
    instanceId: '',
    label: props.label ?? 'Data grid',
    columns: [],
    rows: [],
    rowCount: 0,
    sort: [],
    selection: [],
  };
}
