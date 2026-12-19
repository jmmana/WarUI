import type { WarToastEventMap, WarToastSecurityEventType } from './toast-store-types.js';
import type { WarToastHookContext } from './toast-store-options.js';
import { WarToastHistory, type WarToastHistoryEntry, type WarToastHistoryFilter } from './toast-history.js';
import type { WarToastFormatters } from './toast-i18n.js';
import { WarToastAnnouncer } from './toast-announce.js';
import type { WarToastContent, WarToastDismissReason, WarToastEventName, WarToastPauseSource, WarToastRenderer, WarToastSecurityEvent, WarToastState, WarToastTypeName } from './toast-store-types.js';
import type { WarToastClose, WarToastEvent, WarToastHandle, WarToastOptions, WarToastPatch, WarToastPromiseMessages, WarToastPromiseOptions, WarToastSnapshot } from './toast-store-options.js';
import type { Item, WarToastClock, WarToastDebugState, WarToastDismissAllOptions, WarToasterConfig, WarToastRestoreConfig, WarToastTestMode, WarToastTimerEventType, WarToastTimingStep } from './toast-store-config.js';
import { defaults } from './toast-registry.js';

import { getToasterStoreHost } from './toast-store-host.js';
import { applyAnnounce, announce, getHistory, getEntry, subscribeHistory, getUnreadCount, markRead, markUnread, markAllRead, clearHistory, removeEntry, announceToast, restoreConfig, restoreStore, saveRestorable, restoreToasts, nativeBridge } from './toast-store-history.js';
import { onSecurity, secure, prepare, auditOptions, rendererFor, vetActions, clock, formatters, isReducedMotion, getTimingTrace, testMode, motionDelay, getDebugState, timer, configure, mount } from './toast-store-security.js';
import { show, update } from './toast-store-show.js';
import { dismiss, remove, dismissGroup, updateGroup, dismissAll, pause, resume, extend, getPauseReasons, pauseQueue, resumeQueue, getRemaining, getState, isActive, getAll, find, getQueue, getSnapshot, subscribe, once, onDismissed, onAction, notifyAction, on, off, destroy, bulk, targets } from './toast-store-control.js';
import { promise, durationFor, after, startTimer, stopTimer, restart } from './toast-store-timers.js';
import { duplicateOf, upsert, queued, slotCount, joinsGroupSlot, promote, enter, runHook, exit, destroyItem, move, event, fire, changed } from './toast-store-queue.js';


export class ToasterStore {
  readonly config: WarToasterConfig;

  private items = new Map<string, Item>();

  private listeners = new Map<string, Set<(event: WarToastEvent) => void>>();

  private subscribers = new Set<() => void>();

  private snapshot: readonly WarToastSnapshot[] = Object.freeze([]);

  private dirty = false;

  private notifying = false;

  private blocked = false;

  private mounts = 0;

  private order = 0;

  private pausedAll = new Set<WarToastPauseSource>();

  private held = false;

  constructor(
    readonly id: string,
    config: Partial<WarToasterConfig>,
  ) {
    this.config = { ...defaults, ...config };
    this.history = new WarToastHistory(() => this.clock);
    this.announcer = new WarToastAnnouncer(() => this.clock);
    this.applyAnnounce(config.announce);
    this.history.onRemoteDismiss((key) =>
      this.dismiss(key, { reason: 'synced' }),
    );
    if (config.history !== undefined) this.history.configure(config.history);
    if (config.restore) this.restoreToasts();
  }

  readonly history: WarToastHistory;

  readonly announcer: WarToastAnnouncer;

  private applyAnnounce(input: WarToasterConfig['announce']): void { applyAnnounce(getToasterStoreHost(this), input); }

  /** Speaks a message through the live regions without showing a toast. */
  announce(text: string, politeness: 'polite' | 'assertive' = 'polite'): void { announce(getToasterStoreHost(this), text, politeness); }

  getHistory(filter?: WarToastHistoryFilter): WarToastHistoryEntry[] { return getHistory(getToasterStoreHost(this), filter); }

  getEntry(id: string): WarToastHistoryEntry | undefined { return getEntry(getToasterStoreHost(this), id); }

  subscribeHistory(listener: Parameters<WarToastHistory['subscribe']>[0],): () => void { return subscribeHistory(getToasterStoreHost(this), listener); }

  getUnreadCount(): number { return getUnreadCount(getToasterStoreHost(this)); }

  markRead(ids: string | readonly string[]): number { return markRead(getToasterStoreHost(this), ids); }

  markUnread(ids: string | readonly string[]): number { return markUnread(getToasterStoreHost(this), ids); }

  markAllRead(): number { return markAllRead(getToasterStoreHost(this)); }

  clearHistory(filter?: WarToastHistoryFilter): number { return clearHistory(getToasterStoreHost(this), filter); }

  removeEntry(id: string): boolean { return removeEntry(getToasterStoreHost(this), id); }

  private announceToast(item: Item): void { announceToast(getToasterStoreHost(this), item); }

  private restored = false;

  private leaving = false;

  private restoreConfig(): WarToastRestoreConfig | undefined { return restoreConfig(getToasterStoreHost(this)); }

  private restoreStore(config: WarToastRestoreConfig,): Pick<Storage, 'getItem' | 'setItem'> { return restoreStore(getToasterStoreHost(this), config); }

  /** Writes the toasts that should survive a remount. Plain data only. */
  private saveRestorable(): void { saveRestorable(getToasterStoreHost(this)); }

  /** Shows the saved toasts again with the time they had left. Returns how many. */
  restoreToasts(): number { return restoreToasts(getToasterStoreHost(this)); }

  /** Sends a native notification when asked; may keep the toast out of the page. */
  private nativeBridge(snapshot: WarToastSnapshot, options: WarToastOptions, id: string,): void { nativeBridge(getToasterStoreHost(this), snapshot, options, id); }

  private securityListeners = new Set<(event: WarToastSecurityEvent) => void>();

  /** Listen for sanitizer and URL decisions. Returns the unsubscribe function. */
  onSecurity(listener: (event: WarToastSecurityEvent) => void): () => void { return onSecurity(getToasterStoreHost(this), listener); }

  private secure(type: WarToastSecurityEventType, detail: unknown, id?: string,): void { secure(getToasterStoreHost(this), type, detail, id); }

  /** Turns string content into safe nodes when `contentMode` is `html`. */
  private prepare(content: WarToastContent, options: WarToastOptions,): WarToastContent { return prepare(getToasterStoreHost(this), content, options); }

  private auditOptions(options: WarToastOptions): void { auditOptions(getToasterStoreHost(this), options); }

  private rendererFor(options: WarToastPatch): WarToastRenderer | undefined { return rendererFor(getToasterStoreHost(this), options); }

  /** Drops `href` values whose scheme is not allowed. */
  private vetActions(options: WarToastPatch): WarToastPatch { return vetActions(getToasterStoreHost(this), options); }

  private traces = new Map<string, WarToastTimingStep[]>();

  private lastTrace: WarToastTimingStep[] = [];

  get clock(): WarToastClock { return clock(getToasterStoreHost(this)); }

  /** Formatters for the configured locale, with your overrides applied. */
  get formatters(): WarToastFormatters { return formatters(getToasterStoreHost(this)); }

  /** True when reduced motion is forced or the user prefers it. */
  isReducedMotion(): boolean { return isReducedMotion(getToasterStoreHost(this)); }

  /** Duration pipeline of a toast; empty unless `debugTiming` is on. */
  getTimingTrace(id: string): readonly WarToastTimingStep[] { return getTimingTrace(getToasterStoreHost(this), id); }

  private testMode(): WarToastTestMode | undefined { return testMode(getToasterStoreHost(this)); }

  private motionDelay(ms: number): number { return motionDelay(getToasterStoreHost(this), ms); }

  /** What is on screen, what is waiting and how many timers are running. */
  getDebugState(): WarToastDebugState { return getDebugState(getToasterStoreHost(this)); }

  private timer(type: WarToastTimerEventType, item: Item): void { timer(getToasterStoreHost(this), type, item); }

  configure(config: Partial<WarToasterConfig>): void { configure(getToasterStoreHost(this), config); }

  /** Called by a region element; returns the unmount callback. */
  mount(): () => void { return mount(getToasterStoreHost(this)); }

  show(message: WarToastContent, options: WarToastOptions = {},): WarToastHandle { return show(getToasterStoreHost(this), message, options); }

  update(id: string, patch: WarToastPatch): boolean { return update(getToasterStoreHost(this), id, patch); }

  dismiss(id: string, close: Partial<WarToastClose> = {}): boolean { return dismiss(getToasterStoreHost(this), id, close); }

  /** Removes immediately; `beforeDismiss` is told but cannot veto. */
  remove(id: string, close: Partial<WarToastClose> = {}): boolean { return remove(getToasterStoreHost(this), id, close); }

  dismissGroup(group: string, options: { reason?: WarToastDismissReason } = {},): number { return dismissGroup(getToasterStoreHost(this), group, options); }

  updateGroup(group: string, patch: WarToastPatch): number { return updateGroup(getToasterStoreHost(this), group, patch); }

  dismissAll(options: WarToastDismissAllOptions = {}): number { return dismissAll(getToasterStoreHost(this), options); }

  pause(id?: string, source: WarToastPauseSource = 'api'): void { pause(getToasterStoreHost(this), id, source); }

  resume(id?: string, source: WarToastPauseSource = 'api'): void { resume(getToasterStoreHost(this), id, source); }

  /** Give a toast more time. */
  extend(id: string, ms: number): boolean { return extend(getToasterStoreHost(this), id, ms); }

  /** Why the countdown of a toast is stopped. */
  getPauseReasons(id: string): WarToastPauseSource[] { return getPauseReasons(getToasterStoreHost(this), id); }

  /** Stop showing queued toasts until `resumeQueue()`. */
  pauseQueue(): void { pauseQueue(getToasterStoreHost(this)); }

  resumeQueue(): void { resumeQueue(getToasterStoreHost(this)); }

  /** Milliseconds left before auto-dismiss. */
  getRemaining(id: string): number | undefined { return getRemaining(getToasterStoreHost(this), id); }

  getState(id: string): WarToastState | undefined { return getState(getToasterStoreHost(this), id); }

  isActive(id: string): boolean { return isActive(getToasterStoreHost(this), id); }

  getAll(filter: { group?: string } = {}): WarToastSnapshot[] { return getAll(getToasterStoreHost(this), filter); }

  find(predicate: (toast: WarToastSnapshot) => boolean,): WarToastSnapshot | undefined { return find(getToasterStoreHost(this), predicate); }

  /** Waiting toasts in the order they will be shown. */
  getQueue(): WarToastSnapshot[] { return getQueue(getToasterStoreHost(this)); }

  getSnapshot(): readonly WarToastSnapshot[] { return getSnapshot(getToasterStoreHost(this)); }

  subscribe(listener: () => void): () => void { return subscribe(getToasterStoreHost(this), listener); }

  /** Like `on`, but runs once. */
  once<K extends WarToastEventName>(name: K, listener: (event: WarToastEventMap[K]) => void,): () => void { return once<K>(getToasterStoreHost(this), name, listener); }

  /** Called with the close reason when any toast is removed. */
  onDismissed(listener: ( event: WarToastEvent & { reason: WarToastDismissReason }, ) => void,): () => void { return onDismissed(getToasterStoreHost(this), listener); }

  /** Called when a toast action runs. */
  onAction(listener: (event: WarToastEvent & { actionId: string }) => void,): () => void { return onAction(getToasterStoreHost(this), listener); }

  /** Tells listeners an action ran. Regions call this; it changes nothing else. */
  notifyAction(id: string, actionId: string): void { notifyAction(getToasterStoreHost(this), id, actionId); }

  on<K extends WarToastEventName>(name: K, listener: (event: WarToastEventMap[K]) => void,): () => void { return on<K>(getToasterStoreHost(this), name, listener); }

  off<K extends WarToastEventName>(name: K, listener: (event: WarToastEventMap[K]) => void,): void { off<K>(getToasterStoreHost(this), name, listener); }

  promise<T>(input: Promise<T> | ((signal: AbortSignal) => Promise<T>), messages: WarToastPromiseMessages<T>, options: WarToastPromiseOptions = {},): { handle: WarToastHandle; unwrap: () => Promise<T> } { return promise<T>(getToasterStoreHost(this), input, messages, options); }

  /** Removes every toast and listener, then forgets this instance. */
  destroy(): void { destroy(getToasterStoreHost(this)); }

  private bulk(toasts: readonly WarToastSnapshot[], close: (toast: WarToastSnapshot) => boolean,): number { return bulk(getToasterStoreHost(this), toasts, close); }

  private targets(id?: string): Item[] { return targets(getToasterStoreHost(this), id); }

  private durationFor(type: WarToastTypeName, options: WarToastOptions, message: WarToastContent,): number { return durationFor(getToasterStoreHost(this), type, options, message); }

  private duplicateOf(options: WarToastOptions): Item | undefined { return duplicateOf(getToasterStoreHost(this), options); }

  private upsert(item: Item, patch: WarToastPatch): void { upsert(getToasterStoreHost(this), item, patch); }

  private queued(): Item[] { return queued(getToasterStoreHost(this)); }

  /** Visible slots: a merged group counts once, however many members it has. */
  private slotCount(list: readonly Item[]): number { return slotCount(getToasterStoreHost(this), list); }

  /** True when entering would add a member to an already merged group. */
  private joinsGroupSlot(item: Item, shown: readonly Item[]): boolean { return joinsGroupSlot(getToasterStoreHost(this), item, shown); }

  private promote(): void { promote(getToasterStoreHost(this)); }

  private enter(item: Item): void { enter(getToasterStoreHost(this), item); }

  private runHook<T>(item: Item, hook: (context: WarToastHookContext) => T | Promise<T>, reason: WarToastDismissReason | undefined, done: (value: T | undefined, vetoed: boolean) => void,): void { runHook<T>(getToasterStoreHost(this), item, hook, reason, done); }

  private after(item: Item, delay: number, run: () => void): void { after(getToasterStoreHost(this), item, delay, run); }

  private startTimer(item: Item, kind: WarToastTimerEventType = 'start'): void { startTimer(getToasterStoreHost(this), item, kind); }

  private stopTimer(item: Item): void { stopTimer(getToasterStoreHost(this), item); }

  private restart(item: Item): void { restart(getToasterStoreHost(this), item); }

  private exit(item: Item, close: WarToastClose): void { exit(getToasterStoreHost(this), item, close); }

  private destroyItem(item: Item, close: WarToastClose): void { destroyItem(getToasterStoreHost(this), item, close); }

  private move(item: Item, state: WarToastState, name: WarToastEventName, reason?: WarToastDismissReason,): void { move(getToasterStoreHost(this), item, state, name, reason); }

  private event(name: WarToastEventName, item: Item, from: WarToastState, extra: Partial<WarToastEvent> = {},): WarToastEvent { return event(getToasterStoreHost(this), name, item, from, extra); }

  private fire(name: WarToastEventName, item: Item, from: WarToastState, extra: Partial<WarToastEvent> = {},): void { fire(getToasterStoreHost(this), name, item, from, extra); }

  private changed(): void { changed(getToasterStoreHost(this)); }
}
