/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type {
  WarDataViewStateValidation,
  WarDataViewUrlSyncOptions,
} from './stateurl.js';
import type { WarDataViewShareLinkOptions } from './statelink.js';
import type { WarDataViewBusOptions } from './statebus.js';
import { syncViews, type WarDataViewSavedViews } from './statesaved.js';
import type { WarDataViewDeepLink } from './stateitems.js';
import type { WarDataViewClipboardOptions } from './clipboard.js';
import type { WarDataViewPersistence } from './statepersist.js';
import type { WarDataViewScrollState } from './scrollrestore.js';
import { getStateLayout, type WarDataViewStateColumn } from './statelayout.js';

export const STATE_SLICES = [
  'layout',
  'sort',
  'filters',
  'grouping',
  'page',
  'selection',
  'scroll',
] as const;
export type WarDataViewStateSlice = (typeof STATE_SLICES)[number];

export interface WarDataViewState {
  v: 1;
  /** The version of this shape; the same number as `v`. */
  schemaVersion?: number;
  layout?: { layout: string; density: string; columns?: WarDataViewStateColumn[] };
  sort?: { field: string; direction: 'asc' | 'desc' }[];
  filters?: {
    search: string;
    facets: Record<string, unknown>;
    expression?: unknown;
  };
  grouping?: {
    groupBy: string[];
    collapsed: string[];
    expanded: string[];
  };
  page?: { page: number; pageSize: number };
  selection?: { keys: (string | number)[] };
  scroll?: WarDataViewScrollState & { focusKey?: string | number };
}

export interface WarDataViewStateSelect {
  include?: WarDataViewStateSlice[];
  exclude?: WarDataViewStateSlice[];
  /** How scroll and focus come back. */
  restoreOptions?: {
    scrollStrategy?: 'anchor' | 'pixel';
    restoreFocus?: boolean;
  };
}

export interface WarDataViewStateOptions {
  /** Slices included by default in getState and change detection. */
  slices?: WarDataViewStateSlice[];
  /** `include` and `exclude` in one call throws, and so does an unknown slice name. */
  strictSlices?: boolean;
  /** Emit war-state-change when a slice changes. */
  emitChange?: boolean;
  persistence?: WarDataViewPersistence;
  clipboard?: WarDataViewClipboardOptions;
  urlSync?: WarDataViewUrlSyncOptions;
  deepLink?: WarDataViewDeepLink;
  savedViews?: WarDataViewSavedViews;
  bus?: WarDataViewBusOptions;
  shareLink?: WarDataViewShareLinkOptions;
  validation?: WarDataViewStateValidation;
  [extra: string]: unknown;
}

type Host = any;

export function selectSlices(
  host: Host,
  select: WarDataViewStateSelect = {},
): WarDataViewStateSlice[] {
  const base = select.include ?? host.stateOptions?.slices ?? [...STATE_SLICES];
  return base.filter(
    (slice: WarDataViewStateSlice) =>
      STATE_SLICES.includes(slice) && !select.exclude?.includes(slice),
  );
}

/** With `strictSlices`, a call that names slices wrongly throws. */
export function handleStrictSlices(host: Host, select: WarDataViewStateSelect = {}): void {
  if (!host.stateOptions?.strictSlices) return;
  const { include, exclude } = select;
  if (include && exclude)
    throw new Error('war-data-view: pass include or exclude, not both');
  const unknown = [...(include ?? []), ...(exclude ?? [])].filter(
    (slice) => !STATE_SLICES.includes(slice),
  );
  if (unknown.length)
    throw new Error(
      `war-data-view: unknown state slice "${unknown.join('", "')}"; use ${STATE_SLICES.join(', ')}`,
    );
}

/** JSON-serializable snapshot; only the selected slices are present. */
export function getState(
  host: Host,
  select?: WarDataViewStateSelect,
): WarDataViewState {
  handleStrictSlices(host, select);
  const state: WarDataViewState = { v: 1, schemaVersion: 1 };
  for (const slice of selectSlices(host, select)) {
    if (slice === 'layout') state.layout = getStateLayout(host);
    else if (slice === 'sort')
      state.sort = host.getSort().map((s: any) => ({
        field: s.field,
        direction: s.direction,
      }));
    else if (slice === 'filters')
      state.filters = {
        search: host.searchText,
        facets: structuredClone(host.facetState ?? {}),
        ...(host.filterExpression
          ? { expression: structuredClone(host.filterExpression) }
          : {}),
      };
    else if (slice === 'grouping') {
      const view = dataViewFeatures.getViewState?.(host);
      state.grouping = {
        groupBy: view?.groupBy ?? [],
        collapsed: view?.collapsedGroups ?? [],
        expanded: view?.expandedGroups ?? [],
      };
    } else if (slice === 'page') {
      const info = dataViewFeatures.getPageInfo?.(host);
      if (info) state.page = { page: info.page, pageSize: info.pageSize };
    } else if (slice === 'selection')
      state.selection = { keys: [...host.selectedKeys] };
    else if (slice === 'scroll') {
      const scroll = dataViewFeatures.getScrollState?.(host);
      if (scroll)
        state.scroll = {
          ...scroll,
          ...(host.focusedKey !== undefined
            ? { focusKey: host.focusedKey }
            : {}),
        };
    }
  }
  return state;
}

const last = new WeakMap<object, Map<string, string>>();

/** Emits war-state-change with the changed slices; volatile scroll is excluded unless asked for. */
export function syncState(host: Host): void {
  if (!host.stateOptions) return;
  const slices = selectSlices(host, { exclude: ['scroll'] }).concat(
    host.stateOptions.slices?.includes('scroll') ? ['scroll'] : [],
  );
  dataViewFeatures.syncStatePage?.(host);
  const snapshot = getState(host, { include: [...new Set(slices)] });
  const book = last.get(host) ?? new Map<string, string>();
  const first = !last.has(host);
  last.set(host, book);
  const changed: string[] = [];
  for (const slice of Object.keys(snapshot).filter((k) => k !== 'v' && k !== 'schemaVersion')) {
    const text = JSON.stringify((snapshot as any)[slice]);
    if (book.get(slice) !== text) {
      book.set(slice, text);
      changed.push(slice);
    }
  }
  if (host.stateOptions.savedViews) syncViews(host);
  if (host.stateOptions.persistence && first)
    dataViewFeatures.syncPersist?.(host, []);
  if (!first && changed.length) {
    if (host.stateOptions.emitChange !== false)
      host.emit('state-change', { state: snapshot, changed });
    dataViewFeatures.syncPersist?.(host, changed);
  }
}

registerDataViewFeatures({ getState, syncState });

export { setState } from './stateapply.js';
