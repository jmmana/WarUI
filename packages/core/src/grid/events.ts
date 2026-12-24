import type {
  GridAfterPrintEvent,
  GridBeforePrintEvent,
} from './print-layout.js';
import type { InvariantViolation } from './dev-diagnostics.js';
import type { GridGroupExpansion } from './grouping.js';
import type { XlsxWarning } from './xlsx-export.js';
import type { RowModelStage } from './pipeline.js';
import type { ImportCommittedEvent } from './import-commit.js';
import type { StreamImportProgress } from './streaming-import.js';
import type { GridFileDropEvent } from './file-drop.js';
import type { ServerExportEndEvent, ServerExportStartEvent } from './server-export.js';
import type { DroppedFeaturesEvent } from './dropped-features.js';
import type { TypesInferredEvent } from './type-inference.js';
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
import type {
  GridExportCompleteEvent,
  GridExportProgressEvent,
  GridExportStartEvent,
} from './export-output.js';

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
  /** A per-column failure (`columnId`) or a failed, aborted or cancelled export (`reason`). */
  exportError:
    | { readonly columnId: string; readonly error: unknown }
    | {
        readonly columnId?: undefined;
        readonly error: unknown;
        readonly reason: 'aborted' | 'cancelled' | 'failed';
        readonly format: string;
      };
  exportStart: GridExportStartEvent;
  exportProgress: GridExportProgressEvent;
  exportComplete: GridExportCompleteEvent;
  'export:duplicate-columns': { readonly columnIds: readonly string[] };
  beforePrint: GridBeforePrintEvent;
  afterPrint: GridAfterPrintEvent;
  'batch:committed': BatchInfo;
  importCommitted: ImportCommittedEvent;
  /** GRID-A20-F25: one per committed (or validated) batch of a streaming import. */
  importProgress: StreamImportProgress;
  fileDrop: GridFileDropEvent;
  typesInferred: TypesInferredEvent;
  featuresDropped: DroppedFeaturesEvent;
  serverExportStart: ServerExportStartEvent;
  serverExportEnd: ServerExportEndEvent;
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

/** What the export code needs from the event hub of one grid. */
export interface GridEventHub {
  emit<K extends keyof GridEventMap>(name: K, event: GridEventMap[K]): void;
  emitCollect<K extends keyof GridEventMap>(
    name: K,
    event: GridEventMap[K],
  ): { errors: unknown[]; pending: Promise<unknown>[] };
}

interface Entry {
  readonly listener: unknown;
  readonly run: (event: GridEventMap[keyof GridEventMap]) => unknown;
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
        return (listener as (event: GridEventMap[K]) => unknown)(
          event as GridEventMap[K],
        );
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
    /**
     * Like `emit`, but returns listener errors and promises instead of
     * reporting them, so the caller can await async listeners.
     */
    emitCollect<K extends keyof GridEventMap>(
      name: K,
      event: GridEventMap[K],
    ): { errors: unknown[]; pending: Promise<unknown>[] } {
      const errors: unknown[] = [];
      const pending: Promise<unknown>[] = [];
      const group = groups.get(name);
      if (!group) return { errors, pending };
      for (const entry of [...group].sort((a, b) => b.priority - a.priority)) {
        if (!group.has(entry)) continue;
        try {
          const result = entry.run(event);
          if (result instanceof Promise) pending.push(result);
        } catch (error) {
          errors.push(error);
        }
      }
      return { errors, pending };
    },
    clear(): void {
      for (const group of groups.values())
        for (const entry of group) entry.remove();
    },
  };
}
