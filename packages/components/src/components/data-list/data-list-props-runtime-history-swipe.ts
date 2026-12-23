import { WarDataListAnnouncer,WarDataListTypeAhead,parseBinding,type WarDataListA11yReport } from './a11y.js';
import { DataListPropsProviderCacheRange } from './data-list-props-provider-cache-range.js';
import { WarDataListHistory,type WarDataListConflict,type WarDataListValidationErrors } from './editing.js';
import { WarDataListDebouncer,WarDataListViews } from './state.js';
import type { WarDataListItem,WarDataListKey } from './types.js';
import type { WarDataList } from './war-data-list.js';

export class DataListPropsRuntimeHistorySwipe extends DataListPropsProviderCacheRange {
  private tokenStyleKeys: string[] = [];

  private stateTimer = new WarDataListDebouncer(0);

  private lastStateText = '';

  private applyingState = false;

  private stateViews = new WarDataListViews();

  private stateTrail = new WarDataListHistory(50);

  private channel?: BroadcastChannel;

  private stateReplaying = false;

  private announcer = new WarDataListAnnouncer();

  private auditing = false;

  lastReport?: WarDataListA11yReport;

  private liveText = '';

  private liveAssertive = '';

  private liveTimer?: ReturnType<typeof setTimeout>;

  private typeAheadBuffer = new WarDataListTypeAhead();

  private customShortcuts = new Map<
    string,
    { binding: ReturnType<typeof parseBinding>; action: () => void }
  >();

  private helpOpen = false;

  private loadedLocales = new Set<string>();

  private lastDataState: string = 'idle';

  private lastAnnouncedResults = -1;

  private pseudo = false;

  private history?: WarDataListHistory;

  private editing?: {
    key: WarDataListKey;
    draft: Record<string, unknown>;
    original: unknown;
    isNew: boolean;
    field?: string;
    errors: WarDataListValidationErrors;
    pending: boolean;
  };

  private validateTimer?: ReturnType<typeof setTimeout>;

  private validateAbort?: AbortController;

  private baseline?: WarDataListItem[];

  private conflict?: WarDataListConflict<WarDataListItem>;

  private conflictRetry?: () => Promise<void>;

  private undoToast?: {
    keys: WarDataListKey[];
    timer: ReturnType<typeof setTimeout>;
  };

  private dragState?: {
    keys: WarDataListKey[];
    from: number[];
    group?: string;
    source: WarDataList;
  };

  private dropState?: { index: number; allowed: boolean; message?: string };

  private autoScrollTimer?: ReturnType<typeof setInterval>;

  private handleDrag = false;

  private editAnnouncement = '';

  private lastDirty = false;

  private localLimit = 0;

  private anchorKey?: WarDataListKey;

  private lastPointer = 'mouse';

  private exceptions = new Set<WarDataListKey>();

  private allMode = false;

  private typeBuffer = '';

  private typeTimer?: ReturnType<typeof setTimeout>;

  private pruneNext = false;

  private press?: {
    key: WarDataListKey;
    x: number;
    y: number;
    timer: ReturnType<typeof setTimeout>;
  };

  private suppressClick = false;

  touchSelection = false;

  private menu?: {
    key: WarDataListKey;
    x: number;
    y: number;
    targets: WarDataListKey[];
  };

  private swipeOpen?: { key: WarDataListKey; side: 'leading' | 'trailing' };

  private swipeStart?: {
    key: WarDataListKey;
    x: number;
    y: number;
    width: number;
  };

  private swipeDx = 0;

  private selectionAnnouncement = '';

  private lastResultCount = 0;

  private searchTimer?: ReturnType<typeof setTimeout>;

  private draftSearch = '';

  searchPending = false;

  private queryRequestId = 0;

  private queryAbort?: AbortController;

  private queryInit = false;

  private serverError: unknown;

  facetCountsState: Record<string, { value: unknown; count: number }[]> = {};

  private facetSelection: Record<string, unknown[]> = {};

  private pendingCommit?: () => void;

  private hostWatch?: ResizeObserver;
}
