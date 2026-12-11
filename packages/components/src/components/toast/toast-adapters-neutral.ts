import type {
  WarToasterStore,
  WarToastOptions,
  WarToastHandle,
  WarToastSnapshot,
} from './toast-store.js';
import { createToaster } from './toast-store.js';

/** The Svelte store contract: `subscribe(run)` calls `run` now and on change. */
export interface WarReadable<T> {
  subscribe(run: (value: T) => void): () => void;
}

export interface WarSvelteToaster {
  toasts: WarReadable<readonly WarToastSnapshot[]>;
  show(message: string, options?: WarToastOptions): WarToastHandle;
  dismiss(id: string): boolean;
  store: WarToasterStore;
}

/** Works with Svelte stores (`$toasts`) and runes via `fromStore` without importing Svelte. */
export function createSvelteToaster(toasterId = 'default'): WarSvelteToaster {
  const store = createToaster({ id: toasterId });
  return {
    store,
    toasts: {
      subscribe(run) {
        run(store.getAll());
        return store.subscribe(() => run(store.getAll()));
      },
    },
    show: (message, options) => store.show(message, options),
    dismiss: (id) => store.dismiss(id),
  };
}

/** Signal factory shape shared by Solid (`createSignal`) and compatible libraries. */
export type WarSignalFactory = <T>(
  initial: T,
) => [() => T, (value: T) => unknown];

/** Fine-grained signal of the toast list; each store change sets it once. */
export function createToastSignal(
  createSignal: WarSignalFactory,
  toasterId = 'default',
): {
  toasts: () => readonly WarToastSnapshot[];
  dispose: () => void;
  store: WarToasterStore;
} {
  const store = createToaster({ id: toasterId });
  const [toasts, setToasts] = createSignal<readonly WarToastSnapshot[]>(
    store.getAll(),
  );
  const dispose = store.subscribe(() => setToasts(store.getAll()));
  return { toasts, dispose, store };
}
