import type { InvariantViolation } from './dev-diagnostics.js';
import type { GridGroupExpansion } from './grouping.js';
import type { XlsxWarning } from './xlsx-export.js';
import type { RowModelStage } from './pipeline.js';
import type { BatchInfo, FocusPosition, GridSort } from './state.js';
import type { GridLifecyclePhase } from './lifecycle.js';
import type {
  RemoteWindowFailed,
  RemoteWindowLoaded,
  TotalCountChanged,
  EndOfDataReached,
  BlockEvicted,
  RemoteRefreshed,
  RequestCancelled,
} from './remote.js';
import type { QueryDescriptor } from './query.js';
import type { WarQueryAst } from './query-ast.js';
import type { GridSelectionChange } from './selection-engine.js';
import type { HistoryChange } from './history-engine.js';
import type { GridValidationError } from './validation-engine.js';
import type { GridPluginError } from './plugin-guard.js';
import type { ViewportState } from './viewport.js';

type LifecycleEvents = {
  [Phase in Exclude<GridLifecyclePhase, 'created'> as `lifecycle:${Phase}`]: {
    readonly phase: Phase;
  };
};

export interface GridEventMap extends LifecycleEvents {
  groupExpandedChanged: GridGroupExpansion;
  groupingChanged: {
    readonly previous: readonly string[];
    readonly groupBy: readonly string[];
  };
  'export:warning': { readonly code: 'empty-selection' };
  'export:non-finite': { readonly columnId: string };
  'export:xlsx-warning': {
    readonly code: XlsxWarning;
    readonly columnId?: string;
  };
  exportError: { readonly columnId: string; readonly error: unknown };
  'export:duplicate-columns': { readonly columnIds: readonly string[] };
  'batch:committed': BatchInfo;
  sortChanged: { readonly sort: readonly GridSort[] };
  filterChanged: { readonly active: boolean };
  selectionChanged: { readonly rowIds: readonly string[] };
  cellFocused: { readonly rowId: string; readonly columnId: string };
  'focus:changed': {
    readonly previous: FocusPosition | undefined;
    readonly next: FocusPosition | undefined;
  };
  'rowModel:recomputed': { readonly stages: readonly RowModelStage[] };
  'query:changed': { readonly query: QueryDescriptor };
  queryChange: { readonly ast: WarQueryAst };
  sortChange: { readonly sort: WarQueryAst['sort'] };
  'data:loading': { readonly requestId: number };
  'data:loaded': {
    readonly requestId: number;
    readonly rowCount: number;
    readonly totalCount: number | undefined;
    readonly hasMore: boolean;
  };
  'data:error': { readonly requestId: number; readonly error: unknown };
  remoteWindowLoaded: RemoteWindowLoaded;
  remoteWindowFailed: RemoteWindowFailed;
  totalCountChanged: TotalCountChanged;
  'selection:changed': GridSelectionChange;
  'history:changed': HistoryChange;
  'validation:changed': { readonly errors: readonly GridValidationError[] };
  'grid:error': GridPluginError;
  'diagnostics:invariantViolation': InvariantViolation;
  'viewport:changed': ViewportState;
  'state:imported': {
    readonly warnings: readonly string[];
    readonly migratedFrom: readonly number[];
    readonly announcement: string;
  };
  'plugin:registered': { readonly id: string; readonly version: string };
  'plugin:unregistered': { readonly id: string };
  endOfDataReached: EndOfDataReached;
  blockEvicted: BlockEvicted;
  remoteRefreshed: RemoteRefreshed;
  requestCancelled: RequestCancelled;
}

export interface ListenerOptions {
  readonly priority?: number;
  readonly signal?: AbortSignal;
}

export type GridListener<K extends keyof GridEventMap> = (
  event: GridEventMap[K],
) => void;

interface Entry {
  readonly listener: unknown;
  readonly run: (event: GridEventMap[keyof GridEventMap]) => void;
  readonly priority: number;
  readonly remove: () => void;
}

/** @internal */
export function createGridEvents(report: (error: unknown) => void) {
  const groups = new Map<keyof GridEventMap, Set<Entry>>();

  function register<K extends keyof GridEventMap>(
    name: K,
    listener: GridListener<K>,
    options: ListenerOptions,
    once: boolean,
  ): () => void {
    if (options.signal?.aborted) return () => undefined;
    let group = groups.get(name);
    if (!group) {
      group = new Set();
      groups.set(name, group);
    }
    const remove = () => {
      group.delete(entry);
      if (!group.size && groups.get(name) === group) groups.delete(name);
      options.signal?.removeEventListener('abort', remove);
    };
    const entry: Entry = {
      listener,
      priority: options.priority ?? 0,
      remove,
      run: (event) => {
        if (once) remove();
        listener(event as GridEventMap[K]);
      },
    };
    group.add(entry);
    options.signal?.addEventListener('abort', remove, { once: true });
    return remove;
  }

  return {
    register,
    off<K extends keyof GridEventMap>(
      name: K,
      listener: GridListener<K>,
    ): void {
      for (const entry of groups.get(name) ?? []) {
        if (entry.listener === listener) entry.remove();
      }
    },
    emit<K extends keyof GridEventMap>(name: K, event: GridEventMap[K]): void {
      const group = groups.get(name);
      if (!group) return;
      const ordered = [...group].sort((a, b) => b.priority - a.priority);
      for (const entry of ordered) {
        if (!group.has(entry)) continue;
        try {
          entry.run(event);
        } catch (error) {
          report(error);
        }
      }
    },
    clear(): void {
      for (const group of groups.values())
        for (const entry of group) entry.remove();
    },
  };
}
