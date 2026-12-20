export type { TransferListInternals } from './transfer-list-internals-types.js';
import type { TransferEntry, TransferKey } from './transfer-model.js';
import { TransferHistory } from './transfer-state.js';
import type { WarTransferListTemplateResult, TransferListPlugin } from './transfer-list-api-types.js';
import type { Buckets } from './transfer-list-data-types.js';
import { getTransferListHost } from './transfer-list-host.js';
import type { WarTransferList } from './war-transfer-list.js';
import { handleFocusOut } from './transfer-list-focus.js';
import { handleSubmit } from './transfer-list-form.js';
import { handleHostKey } from './transfer-list-keyboard-grab.js';
import { handleScheme } from './transfer-list-theme.js';
import { handleMarkKbd, handleMarkPointer } from './transfer-list-keyboard.js';
import { handlePinnedKey } from './transfer-list-reorder.js';
import type { TransferListInternals } from './transfer-list-internals-types.js';

const INTERNALS = new WeakMap<object, TransferListInternals>();

/** Returns the private state of one transfer list, creating it on first use. */
export function getTransferListInternals(element: object): TransferListInternals {
  let state = INTERNALS.get(element);
  if (!state) {
    state = createTransferListInternals(element);
    INTERNALS.set(element, state);
  }
  return state;
}


/** Creates the entries, selection, focus and filter state. */
function createModelState() {
  return {
    entries: [],
    byCanon: new Map<unknown, TransferEntry>(),
    stale: true,
    inited: false,
    unc: {},
    selection: {},
    anchor: new Map<string, unknown>(),
    focus: new Map<string, unknown>(),
    pendingFocus: undefined,
    moved: new Set<unknown>(),
    lastIssues: '',
    lastMissing: '',
    valid: true,
    live: '',
    typed: '',
    typedAt: 0,
    view: {},
    raw: new Map<string, string>(),
    timers: new Map<string, ReturnType<typeof setTimeout>>(),
    pinned: new Map<string, Set<unknown>>(),
    lastCounts: new Map<string, string>(),
    remote: new Map<string, TransferEntry[]>(),
    remoteTotal: new Map<string, number>(),
    aborts: new Map<string, AbortController>(),
    viewTouched: new Set<string>(),
    worker: undefined,
    workerFailed: false,
    workerId: 0,
  };
}

/** Creates the tree, cache, validation and history state. */
function createViewState() {
  return {
    tree: new Map<
  unknown,
  { depth: number; parent: unknown; children: unknown[] }
>(),
    expandedInternal: undefined,
    collapsedInternal: new Map<string, Set<string>>(),
    narrow: false,
    resize: undefined,
    failedImages: new Set<unknown>(),
    rev: 0,
    memo: new Map<
  string,
  { sig: string; result: TransferEntry[]; query: string }
>(),
    workerResult: new Map<string, { query: string; keys: Set<unknown> }>(),
    nfCache: new Map<string, Intl.NumberFormat>(),
    fallbacks: new Map<
  string,
  { key: string; requested: string; from: string }
>(),
    lastLocale: undefined,
    localeInit: false,
    cancelled: false,
    filterInited: false,
    touched: false,
    submitted: false,
    custom: '',
    base: undefined,
    shown: undefined,
    vErr: [],
    aErr: [],
    vSig: '',
    vState: '',
    aSeq: 0,
    aTimer: undefined,
    aPending: false,
    stateSig: '',
    hist: new TransferHistory(),
    replaying: false,
    restoring: false,
    formEl: null,
    pendingScroll: undefined,
  };
}

/** Creates the bound event handlers and theme state. */
function createHandlerState(element: object) {
  return {
    onFocusOut: (ev: FocusEvent): void => handleFocusOut(getTransferListHost(element as WarTransferList), ev),
    onSubmit: (): void => handleSubmit(getTransferListHost(element as WarTransferList)),
    onHostKey: (ev: KeyboardEvent): void => handleHostKey(getTransferListHost(element as WarTransferList), ev),
    kbd: false,
    fvCanon: undefined,
    fvSide: '',
    entering: new Set<unknown>(),
    appliedTokens: new Set<string>(),
    appliedClasses: new WeakMap<Element, string[]>(),
    resolvedTheme: undefined,
    themeInit: false,
    schemeQuery: undefined,
    themeObserver: undefined,
    onScheme: (): void => handleScheme(getTransferListHost(element as WarTransferList)),
    markKbd: (): void => handleMarkKbd(getTransferListHost(element as WarTransferList)),
    markPointer: (): void => handleMarkPointer(getTransferListHost(element as WarTransferList)),
  };
}

/** Creates the plugin api, history transaction and middleware state. */
function createApiState() {
  return {
    bus: new Map<string, Set<(...a: unknown[]) => void>>(),
    api: undefined,
    ready: false,
    silent: 0,
    tx: 0,
    txId: 0,
    txDirty: false,
    txGate: undefined,
    txRelease: undefined,
    pluginMap: new Map<
  string,
  {
    plugin: TransferListPlugin;
    offs: Array<() => void>;
    slots: string[];
    teardown?: () => void;
  }
>(),
    slots: new Map<string, () => WarTransferListTemplateResult | string>(),
    inMw: false,
    mw: {
  validate: [],
  transform: [],
  commit: [],
},
  };
}

/** Creates the drag, scroll and remote loading state. */
function createInteractionState(element: object) {
  return {
    warned: false,
    lastQuery: new Map<string, string>(),
    lastPick: undefined,
    searchSource: 'user' as const,
    sortSource: 'user' as const,
    warned2: new Set<string>(),
    rootId: '',
    drag: undefined,
    over: undefined,
    grab: undefined,
    so: [],
    announcedAt: 0,
    ghostX: 0,
    ghostY: 0,
    listeners: [],
    pinnedKey: (k: TransferKey): boolean => handlePinnedKey(getTransferListHost(element as WarTransferList), k),
    log: [],
    scrollTop: new Map<string, number>(),
    scrolling: false,
    scrollTimer: undefined,
    heights: undefined,
    perfLog: [],
    perfN: 0,
    loading: false,
    loadError: undefined,
    requestId: 0,
    abort: undefined,
    loadedPage: 0,
    pages: undefined,
    lastParams: undefined,
    total: undefined,
    loadTimer: undefined,
    delayed: false,
    excluded: new Set<unknown>(),
    allMatching: false,
    serverTimer: undefined,
  };
}

/** Creates the private state with the same initial values the fields had. */
function createTransferListInternals(element: object): TransferListInternals {
  const state: TransferListInternals = {
    ...createModelState(),
    ...createViewState(),
    ...createHandlerState(element),
    ...createApiState(),
    ...createInteractionState(element),
    get uncontrolled(): Buckets { return state.unc; },
    set uncontrolled(v: Buckets) { state.unc = v; state.rev++; state.memo.clear(); },
    get sourceOrder(): unknown[] { return state.so; },
    set sourceOrder(v: unknown[]) { state.so = v; state.rev++; },
  };
  return state;
}
