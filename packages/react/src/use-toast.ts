'use client';

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  createToaster,
  type WarToasterStore,
  type WarToastHandle,
  type WarToastOptions,
  type WarToastSnapshot,
} from '@warlockcode/warui';

const ToasterContext = createContext<WarToasterStore | undefined>(undefined);

export interface WarToasterProviderProps {
  /** Which toaster this subtree talks to (default `default`). */
  toasterId?: string;
  children?: ReactNode;
}

/** Makes one toaster the nearest one for every `useToast()` below it. */
export function WarToasterProvider(
  props: WarToasterProviderProps,
): ReactElement {
  const store = useMemo<WarToasterStore>(
    () => createToaster({ id: props.toasterId ?? 'default' }),
    [props.toasterId],
  );
  return createElement(
    ToasterContext.Provider,
    { value: store },
    props.children,
  );
}

function useStore(toasterId?: string): WarToasterStore {
  const context = useContext(ToasterContext);
  return useMemo<WarToasterStore>(
    () =>
      toasterId === undefined
        ? (context ?? createToaster({ id: 'default' }))
        : createToaster({ id: toasterId }),
    [context, toasterId],
  );
}

/** The toast list of the nearest toaster, re-rendered through useSyncExternalStore. */
export function useToasterState(
  toasterId?: string,
): readonly WarToastSnapshot[] {
  const store = useStore(toasterId);
  const cache = useRef<readonly WarToastSnapshot[]>([]);
  const getSnapshot = useCallback(() => {
    const next = store.getAll();
    const same =
      next.length === cache.current.length &&
      next.every((toast, index) => toast === cache.current[index]);
    if (!same) cache.current = next;
    return cache.current;
  }, [store]);
  return useSyncExternalStore(
    store.subscribe.bind(store),
    getSnapshot,
    getSnapshot,
  );
}

export interface UseToastResult {
  show(message: string, options?: WarToastOptions): WarToastHandle;
  success(message: string, options?: WarToastOptions): WarToastHandle;
  error(message: string, options?: WarToastOptions): WarToastHandle;
  info(message: string, options?: WarToastOptions): WarToastHandle;
  warning(message: string, options?: WarToastOptions): WarToastHandle;
  dismiss(id: string): boolean;
  readonly store: WarToasterStore;
}

/** Imperative toast API bound to the nearest provider. */
export function useToast(toasterId?: string): UseToastResult {
  const store = useStore(toasterId);
  return useMemo(
    () => ({
      store,
      show: (message, options) => store.show(message, options),
      success: (message, options) =>
        store.show(message, { ...options, type: 'success' }),
      error: (message, options) =>
        store.show(message, { ...options, type: 'error' }),
      info: (message, options) =>
        store.show(message, { ...options, type: 'info' }),
      warning: (message, options) =>
        store.show(message, { ...options, type: 'warning' }),
      dismiss: (id) => store.dismiss(id),
    }),
    [store],
  );
}
