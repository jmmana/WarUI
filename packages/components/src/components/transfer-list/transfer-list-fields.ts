import { type TransferEntry, type TransferKey } from './transfer-model.js';
import { TransferHistory, type TransferSnapshot } from './transfer-state.js';
import { TransferCache } from './transfer-load.js';
import { type WarTransferListTemplateResult, type TransferSelection, type TransferViewState } from './transfer-types.js';
import { type TransferMiddleware, type TransferListPlugin, type TransferApi } from './transfer-api-types.js';
import { type DragState, type DragOver, type TransferWorkerLike, type TransferLoadRequest, type Buckets } from './transfer-data-types.js';
import { getWarTransferListHost } from './transfer-host.js';
import { getCanonKey } from './transfer-value.js';
import { isPinnedEntry } from './transfer-dnd-rules.js';
import { TransferDataLoadingProps } from './transfer-props-data-loading.js';

/** Holds the private state fields and derived getters of the transfer list. */
export class TransferListFields extends TransferDataLoadingProps {
  protected entries: TransferEntry[] = [];
  protected byCanon = new Map<unknown, TransferEntry>();
  protected isStale = true;
  protected isInited = false;
  #unc: Buckets = {};
  protected get uncontrolled(): Buckets {
    return this.#unc;
  }
  protected set uncontrolled(v: Buckets) {
    this.#unc = v;
    this.rev++;
    this.memo.clear();
  }
  protected selection: TransferSelection = {};
  protected anchor = new Map<string, unknown>();
  protected focusInternal = new Map<string, unknown>();
  protected pendingFocus: { side: string; canon: unknown; button?: string } | undefined;
  protected moved = new Set<unknown>();
  protected lastIssues = '';
  protected lastMissing = '';
  protected isCountValid = true;
  protected live = '';
  protected typed = '';
  protected typedAt = 0;

  protected get ids(): string[] {
    return this.targets?.length ? this.targets.map((t) => t.id) : ['target'];
  }
  protected get multi(): boolean {
    return Boolean(this.targets?.length);
  }
  protected get shared(): boolean {
    return this.membership === 'shared';
  }
  // ---- view state: search, chips, sort ---------------------------------------

  protected view: Record<string, TransferViewState> = {};
  protected raw = new Map<string, string>();
  protected timers = new Map<string, ReturnType<typeof setTimeout>>();
  protected pinned = new Map<string, Set<unknown>>();
  protected lastCounts = new Map<string, string>();
  protected remote = new Map<string, TransferEntry[]>();
  protected remoteTotal = new Map<string, number>();
  protected aborts = new Map<string, AbortController>();
  protected viewTouched = new Set<string>();
  protected worker: TransferWorkerLike | undefined;
  protected isWorkerFailed = false;
  protected workerId = 0;
  protected tree = new Map<
    unknown,
    { depth: number; parent: unknown; children: unknown[] }
  >();
  protected expandedInternal: Set<unknown> | undefined;
  protected collapsedInternal = new Map<string, Set<string>>();
  protected isNarrow = false;
  protected failedImages = new Set<unknown>();
  protected rev = 0;
  protected memo = new Map<
    string,
    { sig: string; result: TransferEntry[]; query: string }
  >();
  filterCalls = 0;
  protected workerResult = new Map<string, { query: string; keys: Set<unknown> }>();
  protected get loc(): string | undefined {
    return this.locale ?? (this.lang || undefined);
  }
  protected nfCache = new Map<string, Intl.NumberFormat>();
  protected fallbacks = new Map<
    string,
    { key: string; requested: string; from: string }
  >();
  protected lastLocale: string | undefined;
  protected isLocaleInit = false;
  protected isCancelled = false;
  protected isFilterInited = false;
  // ---- forms, validation, state (A07) ---------------------------------------

  protected isTouchedInternal = false;
  protected isSubmittedInternal = false;
  protected custom = '';
  protected base: TransferSnapshot | undefined;
  protected shown: Array<{ type: string; message: string }> | undefined;
  protected vErr: Array<{ type: string; message: string }> = [];
  protected aErr: Array<{ type: string; message: string }> = [];
  protected vSig = '';
  protected vState = '';
  protected aSeq = 0;
  protected aTimer: ReturnType<typeof setTimeout> | undefined;
  protected isAsyncPending = false;
  protected stateSig = '';
  protected hist = new TransferHistory();
  protected isReplaying = false;
  protected isRestoring = false;
  protected pendingScroll: Record<string, unknown> | undefined;
  protected get minN(): number | undefined {
    return this.minItems ?? this.minTargetItems;
  }
  protected get maxN(): number | undefined {
    return this.maxItems ?? this.maxTargetItems;
  }
  // ---- theming (A10) --------------------------------------------------------

  protected isKeyboard = false;
  protected fvCanon: unknown;
  protected fvSide = '';
  protected entering = new Set<unknown>();
  protected appliedTokens = new Set<string>();
  protected appliedClasses = new WeakMap<Element, string[]>();
  protected resolvedThemeInternal: string | undefined;
  protected isThemeInit = false;

  // ---- programmatic API (A11) -------------------------------------------------

  protected bus = new Map<string, Set<(...a: unknown[]) => void>>();
  protected api: TransferApi | undefined;
  protected isReady = false;
  protected silent = 0;
  protected tx = 0;
  protected txId = 0;
  protected isTxDirty = false;
  protected txGate: Promise<void> | undefined;
  protected txRelease: (() => void) | undefined;
  protected pluginMap = new Map<
    string,
    {
      plugin: TransferListPlugin;
      offs: Array<() => void>;
      slots: string[];
      teardown?: () => void;
    }
  >();
  protected slots = new Map<string, () => WarTransferListTemplateResult | string>();
  protected isInMiddleware = false;
  protected mw: Record<string, TransferMiddleware[]> = {
    validate: [],
    transform: [],
    commit: [],
  };
  protected isWarned = false;
  protected lastQuery = new Map<string, string>();
  protected lastPick?: TransferKey;
  protected searchSource: 'user' | 'api' = 'user';
  protected sortSource: 'user' | 'api' = 'user';
  protected warned2 = new Set<string>();
  protected rootId = '';

  // ---- drag and drop -------------------------------------------------------

  protected drag: DragState | undefined;
  protected over: DragOver | undefined;
  protected grab:
    | {
        side: string;
        canon: unknown;
        key: TransferKey;
        snapshot: Buckets;
        start: number;
      }
    | undefined;
  #so: unknown[] = [];
  protected get sourceOrder(): unknown[] {
    return this.#so;
  }
  protected set sourceOrder(v: unknown[]) {
    this.#so = v;
    this.rev++;
  }
  protected announcedAt = 0;
  #scrollFrame = 0;
  protected ghostX = 0;
  protected ghostY = 0;
  protected listeners: Array<[string, EventListener]> = [];
  protected getPinnedKey = (k: TransferKey): boolean =>
    isPinnedEntry(getWarTransferListHost(this), this.byCanon.get(getCanonKey(getWarTransferListHost(this), k)));
  protected log: string[] = [];

  // ---- large data ------------------------------------------------------------

  protected scrollTopInternal = new Map<string, number>();
  protected isListScrolling = false;
  protected scrollTimer: ReturnType<typeof setTimeout> | undefined;
  protected heights: TransferCache<number> | undefined;
  protected perfLog: Array<Record<string, unknown>> = [];
  protected perfN = 0;

  // ---- async data ----------------------------------------------------------------

  protected isLoadingInternal = false;
  protected loadError: unknown;
  protected requestId = 0;
  protected abort: AbortController | undefined;
  protected loadedPage = 0;
  protected pages: TransferCache<readonly unknown[]> | undefined;
  protected lastParams: TransferLoadRequest | undefined;
  protected total: number | undefined;
  protected loadTimer: ReturnType<typeof setTimeout> | undefined;
  protected isDelayed = false;
  protected excluded = new Set<unknown>();
  protected isAllMatching = false;
  protected serverTimer: ReturnType<typeof setTimeout> | undefined;
}
