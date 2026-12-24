import type { WarDataViewPreset } from './presets.js';
import type {
  WarDataViewData,
  WarDataViewEmission,
  WarDataViewError,
  WarDataViewItem,
  WarDataViewKey,
  WarDataViewLoadState,
  WarDataViewCacheEntry,
  WarDataViewLoadReason,
  WarDataViewHookContext,
} from './types.js';
import type { RowCache, RequestRun } from './data-view-types.js';

/** Private fields of WarDataView. */
export interface DataViewHostState {
  loadingShown: boolean;
  loadingTimer: number | undefined;
  groupsSeen: string;
  mediaObserver: IntersectionObserver | undefined;
  mediaObserverMargin: string | undefined;
  flipFirst: Map<Element, DOMRect> | undefined;
  flipRuns: Animation[];
  restoreFocusKey: WarDataViewKey | undefined;
  responsiveObserver: ResizeObserver | undefined;
  lastResponsiveWidth: number;
  layoutOverridden: boolean;
  applyingBreakpoint: boolean;
  storedPresets: WarDataViewPreset[];
  restoringState: boolean;
  scores: Map<WarDataViewKey, number>;
  defaultEmpty: () => import('lit').TemplateResult<1>;
  hooked: Map<string, WarDataViewHookContext>;
  itemSizes: Map<WarDataViewKey, number>;
  virtualTotal: number;
  virtualKeys: WarDataViewKey[];
  virtualWindow: {
    start: number;
    end: number;
    before: number;
    after: number;
    indexAt?: (at: number) => number;
  };
  persistRestored: boolean;
  pointerQuery: MediaQueryList | undefined;
  masonryObserver: ResizeObserver | undefined;
  masonryFrame: number;
  source: WarDataViewData;
  rows: WarDataViewItem[];
  keyed: Map<WarDataViewKey, WarDataViewItem>;
  rowCache: Map<WarDataViewKey, RowCache>;
  dirty: Set<WarDataViewKey>;
  state: WarDataViewLoadState;
  failure: WarDataViewError | undefined;
  runs: Set<RequestRun>;
  loadQueued: boolean;
  persistBefore: unknown[] | undefined;
  currentSignal: AbortSignal | undefined;
  lastQuery: Readonly<Record<string, unknown>>;
  queue: Promise<void>;
  generation: number;
  queueEpoch: number;
  stopStream: (() => void) | undefined;
  paused: boolean;
  emissions: WarDataViewEmission[];
  frame: number | undefined;
  streamDone: boolean;
  attempt: number;
  renderedKeys: WarDataViewKey[];
  focusedKey: WarDataViewKey | undefined;
  announcement: string;
  batchFrame: boolean;
  pollTimer: number | undefined;
  pollPaused: boolean;
  pollCount: number;
  reason: WarDataViewLoadReason;
  requeryQueued: boolean;
  pending: Map<WarDataViewKey, number>;
  chains: Map<WarDataViewKey, Promise<undefined>>;
  baseline: Map<WarDataViewKey, WarDataViewItem | undefined>;
  requeryTimer: number | undefined;
  localCache: Map<string, WarDataViewCacheEntry>;
  onVisibility: () => void;
  collators: Map<string, Intl.Collator | null>;
  onHostScroll: () => void;
}
