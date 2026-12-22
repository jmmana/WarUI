import type {
  WarDataViewData,
  WarDataViewItem,
  WarDataViewKey,
  WarDataViewLoadState,
  WarDataViewError,
  WarDataViewQuery,
  WarDataViewEmission,
  WarDataViewLoadReason,
  WarDataViewGroupState,
  WarDataViewCacheEntry,
} from './types.js';
import type { RowCache, RequestRun } from './data-view-types.js';
import { DataViewEventPropertiesBase } from './data-view-base-event-properties.js';

/** Holds the private rows, caches, queues, timers and stream state of the data view. */
export class DataViewInternalStateBase extends DataViewEventPropertiesBase {
  protected source: WarDataViewData;

  protected rows: WarDataViewItem[] = [];

  protected keyed = new Map<WarDataViewKey, WarDataViewItem>();

  protected rowCache = new Map<WarDataViewKey, RowCache>();

  protected dirty = new Set<WarDataViewKey>();

  protected state: WarDataViewLoadState = 'idle';

  protected failure?: WarDataViewError;

  protected runs = new Set<RequestRun>();

  protected loadQueued = false;

  protected persistBefore?: unknown[];

  protected currentSignal?: AbortSignal;

  protected lastQuery: WarDataViewQuery = {};

  protected queue: Promise<void> = Promise.resolve();

  protected generation = 0;

  protected queueEpoch = 0;

  protected stopStream?: () => void;

  protected paused = false;

  protected emissions: WarDataViewEmission[] = [];

  protected frame?: number;

  protected streamDone = false;

  protected attempt = 0;

  protected renderedKeys: WarDataViewKey[] = [];

  protected focusedKey?: WarDataViewKey;

  protected announcement = '';

  protected batchFrame = false;

  protected pollTimer?: ReturnType<typeof setTimeout>;

  protected pollPaused = false;

  protected pollCount = 0;

  protected reason: WarDataViewLoadReason = 'initial';

  protected requeryQueued = false;

  protected readonly pending = new Map<WarDataViewKey, number>();

  protected readonly chains = new Map<WarDataViewKey, Promise<undefined>>();

  protected readonly baseline = new Map<
    WarDataViewKey,
    WarDataViewItem | undefined
  >();

  readonly groupStates = new Map<string, WarDataViewGroupState>();

  protected requeryTimer?: ReturnType<typeof setTimeout>;

  protected localCache = new Map<string, WarDataViewCacheEntry>();

  readonly cacheKeys: string[] = [];
}
