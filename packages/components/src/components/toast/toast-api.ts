import { ToasterStore } from './toast-store-class.js';
import type { WarToastDebugState, WarToasterConfig } from './toast-store-config.js';
import type { WarToastHandle, WarToastOptions } from './toast-store-options.js';
import type { WarToastContent, WarToastType } from './toast-store-types.js';
import { customTypes, instances, memoryRestore, resetToastSequence, templates, warnedTypes } from './toast-registry.js';

export type WarToasterStore = ToasterStore;

export interface WarToastLeakReport {
  toasters: number;
  toasts: number;
  timers: number;
  details: WarToastDebugState[];
}

/** State of every toaster, for debugging and tests. */
export function getToastDebugState(): WarToastDebugState[] {
  return [...instances.values()].map((store) => store.getDebugState());
}

/**
 * Destroys every toaster and registry entry so the next test starts clean.
 * With `assertClean` it throws when toasts or timers were left behind.
 */
export function resetWarToast(
  options: { assertClean?: boolean } = {},
): WarToastLeakReport {
  const details = getToastDebugState();
  const report: WarToastLeakReport = {
    toasters: details.length,
    toasts: details.reduce((n, d) => n + d.toasts.length, 0),
    timers: details.reduce((n, d) => n + d.timers, 0),
    details: details.filter((d) => d.toasts.length || d.timers),
  };
  for (const store of [...instances.values()]) store.destroy();
  instances.clear();
  customTypes.clear();
  templates.clear();
  warnedTypes.clear();
  if (options.assertClean && (report.toasts || report.timers))
    throw new Error(
      `WarToast leak: ${report.toasts} toast(s) and ${report.timers} timer(s) were left behind.`,
    );
  return report;
}

/** Returns the isolated toaster with this id, creating it on first use. */
export function createToaster(
  options: Partial<WarToasterConfig> & { id?: string } = {},
): WarToasterStore {
  const { id = 'default', ...config } = options;
  let store = instances.get(id);
  if (!store) instances.set(id, (store = new ToasterStore(id, config)));
  else store.configure(config);
  return store;
}

type Shortcut = (
  message: WarToastContent,
  options?: WarToastOptions,
) => WarToastHandle;

export type WarToastApi = Shortcut & {
  [K in Exclude<WarToastType, 'neutral'>]: Shortcut;
} & Pick<
    WarToasterStore,
    | 'update'
    | 'dismiss'
    | 'remove'
    | 'dismissGroup'
    | 'updateGroup'
    | 'dismissAll'
    | 'pause'
    | 'resume'
    | 'getPauseReasons'
    | 'pauseQueue'
    | 'resumeQueue'
    | 'extend'
    | 'getRemaining'
    | 'getState'
    | 'isActive'
    | 'getAll'
    | 'find'
    | 'getQueue'
    | 'getSnapshot'
    | 'subscribe'
    | 'on'
    | 'off'
    | 'once'
    | 'onDismissed'
    | 'onAction'
    | 'announce'
    | 'getHistory'
    | 'getEntry'
    | 'subscribeHistory'
    | 'getUnreadCount'
    | 'markRead'
    | 'markUnread'
    | 'markAllRead'
    | 'clearHistory'
    | 'removeEntry'
    | 'promise'
  >;

/** The imperative API bound to one toaster. */
const STORE_API_METHODS = [
  'update', 'dismiss', 'remove', 'dismissGroup', 'updateGroup', 'dismissAll',
  'pause', 'resume', 'getPauseReasons', 'pauseQueue', 'resumeQueue', 'extend',
  'getRemaining', 'getState', 'isActive', 'getAll', 'find', 'getQueue',
  'getSnapshot', 'subscribe', 'on', 'off', 'once', 'onDismissed', 'onAction',
  'announce', 'getHistory', 'getEntry', 'subscribeHistory', 'getUnreadCount',
  'markRead', 'markUnread', 'markAllRead', 'clearHistory', 'removeEntry', 'promise',
] as const;

/** Executes toastFor. */
export function toastFor(toasterId = 'default'): WarToastApi {
  const store = () => createToaster({ id: toasterId });
  const show: Shortcut = (message, options) => store().show(message, options);
  const api = show as unknown as Record<string, unknown>;
  for (const type of [
    'info',
    'success',
    'warning',
    'error',
    'loading',
  ] as const)
    api[type] = (message: WarToastContent, options?: WarToastOptions) =>
      show(message, { ...options, type });
  for (const name of STORE_API_METHODS)
    api[name] = (...args: unknown[]) => {
      const target = store();
      return (target[name] as (...all: unknown[]) => unknown).apply(
        target,
        args,
      );
    };
  return api as unknown as WarToastApi;
}

/** Shows a toast in the default `<war-toaster>` region. */
export const toast: WarToastApi = toastFor();
