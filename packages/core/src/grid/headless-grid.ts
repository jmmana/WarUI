import { createGrid, type GridApi, type GridOptions } from './create-grid.js';
import type { GridSort } from './state.js';

export interface HeadlessPlugin {
  readonly id: string;
  /** A plugin that needs the DOM is reported as incompatible. */
  readonly requiresDom?: boolean;
}

export type HeadlessAction =
  | { readonly type: 'sort'; readonly sort: readonly GridSort[] }
  | { readonly type: 'select'; readonly rowIds: readonly string[] }
  | {
      readonly type: 'focus';
      readonly rowId: string;
      readonly columnId: string;
    };

export interface HeadlessSnapshot {
  readonly version: number;
  readonly sort: readonly GridSort[];
  readonly selection: readonly string[];
  readonly visibleRowCount: number;
  readonly columns: readonly string[];
}

export interface HeadlessGrid<TRow extends object> {
  readonly api: GridApi<TRow>;
  getRowModel(): ReturnType<GridApi<TRow>['getRowModel']>;
  getVisibleColumns(): readonly string[];
  dispatch(action: HeadlessAction): void;
  subscribe(listener: (snapshot: HeadlessSnapshot) => void): () => void;
  /** Plain data: it survives JSON.stringify and JSON.parse. */
  snapshot(): HeadlessSnapshot;
  /** Plugins that cannot run without a DOM. */
  readonly incompatiblePlugins: readonly string[];
  dispose(): void;
}

export function createHeadlessGrid<TRow extends object>(
  options: GridOptions<TRow>,
  plugins: readonly HeadlessPlugin[] = [],
): HeadlessGrid<TRow> {
  const api = createGrid<TRow>({ batching: 'sync', ...options });
  const snapshot = (): HeadlessSnapshot => {
    const state = api.getState();
    return {
      version: state.version,
      sort: state.query.sort,
      selection: state.selection.rowIds,
      visibleRowCount: api.getRowModel().visible.length,
      columns: api
        .getColumns()
        .filter((c) => !c.hidden)
        .map((c) => c.id),
    };
  };
  return {
    api,
    getRowModel: () => api.getRowModel(),
    getVisibleColumns: () => snapshot().columns,
    snapshot,
    incompatiblePlugins: plugins.filter((p) => p.requiresDom).map((p) => p.id),
    dispatch(action) {
      if (action.type === 'sort') api.setSort(action.sort);
      else if (action.type === 'select') api.setSelection(action.rowIds);
      else api.focusCell(action.rowId, action.columnId);
    },
    subscribe: (listener) =>
      api.subscribe(
        () => snapshot(),
        (value) => listener(value),
        { equalityFn: (a, b) => a.version === b.version },
      ),
    dispose: () => api.dispose(),
  };
}
