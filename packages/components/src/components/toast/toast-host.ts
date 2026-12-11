import {
  createToaster,
  type WarToasterStore,
  type WarToastHandle,
  type WarToastOptions,
} from './toast-store.js';

export const TOAST_HOST_SYMBOL = Symbol.for('warui.toast.host');

export type WarToastCompatibility = 'strict' | 'minor' | 'any';

export interface WarToastHostInfo {
  version: string;
  name?: string;
}

interface HostRecord {
  info: WarToastHostInfo;
  store: WarToasterStore;
}

type HostRegistry = Record<symbol, HostRecord | undefined>;

const registry = () => globalThis as unknown as HostRegistry;

function parse(version: string): [number, number, number] {
  const [major = 0, minor = 0, patch = 0] = version
    .split('-')[0]!
    .split('.')
    .map((part) => Number.parseInt(part, 10) || 0);
  return [major, minor, patch];
}

/** `strict`: identical; `minor`: same major and host minor >= ours; `any`: always. */
export function isCompatible(
  host: string,
  mine: string,
  mode: WarToastCompatibility,
): boolean {
  if (mode === 'any') return true;
  const a = parse(host);
  const b = parse(mine);
  if (mode === 'strict') return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  return a[0] === b[0] && a[1] >= b[1];
}

/** The first micro-frontend to register becomes the host others share. */
export function registerHost(
  info: WarToastHostInfo,
  toasterId = 'default',
): boolean {
  if (registry()[TOAST_HOST_SYMBOL]) return false;
  registry()[TOAST_HOST_SYMBOL] = {
    info,
    store: createToaster({ id: toasterId }),
  };
  return true;
}

export function unregisterHost(): void {
  registry()[TOAST_HOST_SYMBOL] = undefined;
}

export interface WarToastHostConnection {
  /** True when no compatible host was found and a local toaster is used. */
  readonly local: boolean;
  readonly hostInfo: WarToastHostInfo | undefined;
  show(message: string, options?: WarToastOptions): WarToastHandle;
}

export function connectToHost(options: {
  version: string;
  namespace: string;
  compatibility?: WarToastCompatibility;
  /** When false a missing or incompatible host throws instead of falling back. */
  fallbackLocal?: boolean;
}): WarToastHostConnection {
  const host = registry()[TOAST_HOST_SYMBOL];
  const compatible =
    host &&
    isCompatible(
      host.info.version,
      options.version,
      options.compatibility ?? 'minor',
    );
  if (!compatible && options.fallbackLocal === false)
    throw new Error('No compatible WarToast host is registered.');
  const store = compatible
    ? host.store
    : createToaster({ id: `local-${options.namespace}` });
  return {
    local: !compatible,
    hostInfo: compatible ? host.info : undefined,
    show: (message, showOptions = {}) =>
      store.show(message, { ...showOptions, namespace: options.namespace }),
  };
}
