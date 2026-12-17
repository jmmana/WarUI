import type { WarToastHookContext } from './toast-store-options.js';
import type { WarToastSecurityEventType } from './toast-store-types.js';
import type { ToasterStore } from './toast-store-class.js';
import type { WarToastContent, WarToastDismissReason, WarToastEventName, WarToastPauseSource, WarToastRenderer, WarToastSecurityEvent, WarToastState, WarToastTypeName } from './toast-store-types.js';
import type { WarToastClose, WarToastEvent, WarToastOptions, WarToastPatch, WarToastSnapshot } from './toast-store-options.js';
import type { Item, WarToasterConfig, WarToastRestoreConfig, WarToastTestMode, WarToastTimerEventType, WarToastTimingStep } from './toast-store-config.js';

/** Private and protected members of ToasterStore used by the split modules. */
export interface ToasterStoreInternals {
  items: Map<string, Item>;
  listeners: Map<string, Set<(event: WarToastEvent) => void>>;
  subscribers: Set<() => void>;
  snapshot: readonly WarToastSnapshot[];
  dirty: boolean;
  notifying: boolean;
  blocked: boolean;
  mounts: number;
  order: number;
  pausedAll: Set<WarToastPauseSource>;
  held: boolean;
  applyAnnounce(input: WarToasterConfig['announce']): void;
  announceToast(item: Item): void;
  restored: boolean;
  leaving: boolean;
  restoreConfig(): WarToastRestoreConfig | undefined;
  restoreStore(config: WarToastRestoreConfig): Pick<Storage, 'getItem' | 'setItem'>;
  saveRestorable(): void;
  nativeBridge(snapshot: WarToastSnapshot, options: WarToastOptions, id: string): void;
  securityListeners: Set<(event: WarToastSecurityEvent) => void>;
  secure(type: WarToastSecurityEventType, detail: unknown, id?: string): void;
  prepare(content: WarToastContent, options: WarToastOptions): WarToastContent;
  auditOptions(options: WarToastOptions): void;
  rendererFor(options: WarToastPatch): WarToastRenderer | undefined;
  vetActions(options: WarToastPatch): WarToastPatch;
  traces: Map<string, WarToastTimingStep[]>;
  lastTrace: WarToastTimingStep[];
  testMode(): WarToastTestMode | undefined;
  motionDelay(ms: number): number;
  timer(type: WarToastTimerEventType, item: Item): void;
  bulk(toasts: readonly WarToastSnapshot[], close: (toast: WarToastSnapshot) => boolean): number;
  targets(id?: string): Item[];
  durationFor(type: WarToastTypeName, options: WarToastOptions, message: WarToastContent): number;
  duplicateOf(options: WarToastOptions): Item | undefined;
  upsert(item: Item, patch: WarToastPatch): void;
  queued(): Item[];
  slotCount(list: readonly Item[]): number;
  joinsGroupSlot(item: Item, shown: readonly Item[]): boolean;
  promote(): void;
  enter(item: Item): void;
  runHook<T>(item: Item, hook: (context: WarToastHookContext) => T | Promise<T>, reason: WarToastDismissReason | undefined, done: (value: T | undefined, vetoed: boolean) => void): void;
  after(item: Item, delay: number, run: () => void): void;
  startTimer(item: Item, kind?: WarToastTimerEventType): void;
  stopTimer(item: Item): void;
  restart(item: Item): void;
  exit(item: Item, close: WarToastClose): void;
  destroyItem(item: Item, close: WarToastClose): void;
  move(item: Item, state: WarToastState, name: WarToastEventName, reason?: WarToastDismissReason): void;
  event(name: WarToastEventName, item: Item, from: WarToastState, extra?: Partial<WarToastEvent>): WarToastEvent;
  fire(name: WarToastEventName, item: Item, from: WarToastState, extra?: Partial<WarToastEvent>): void;
  changed(): void;
}

/** ToasterStore as the split modules see it: public members plus ToasterStoreInternals. */
export type ToasterStoreHost = Pick<ToasterStore, keyof ToasterStore> & ToasterStoreInternals;

/** Gives the split modules typed access to the element's private members. */
export function getToasterStoreHost(element: ToasterStore): ToasterStoreHost {
  return element as unknown as ToasterStoreHost;
}
