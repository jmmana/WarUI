import type { WarToaster } from './war-toaster.js';
import { createToaster } from './toast-store.js';

export interface WarToastLazyOptions {
  toasterId?: string;
  /** Where the region is appended; defaults to document.body. */
  parent?: Element;
  /** Remove the region this many ms after the last toast left; 0 keeps it. */
  removeAfterIdleMs?: number;
}

export interface WarToastLazyMount {
  readonly mounted: boolean;
  /** Number of nodes created for the region (0 until the first toast). */
  readonly mounts: number;
  dispose(): void;
}

/**
 * Creates the `<war-toaster>` region, its live regions and styles only when
 * the first toast is requested; optionally removes it again after a quiet
 * period. Safe to call where no DOM exists (it does nothing).
 */
/** Loads the toaster module and appends a new war-toaster element to the parent. */
async function createLazyToasterElement(id: string, parent: Element | undefined, isCancelled: () => boolean): Promise<WarToaster | undefined> {
  await import('./war-toaster.js');
  if (isCancelled()) return undefined;
  const element = document.createElement('war-toaster') as WarToaster;
  element.toasterId = id;
  (parent ?? document.body).append(element);
  return element;
}

export function mountToasterLazily(
  options: WarToastLazyOptions = {},
): WarToastLazyMount {
  const id = options.toasterId ?? 'default';
  const store = createToaster({ id });
  let element: WarToaster | undefined;
  let mounts = 0;
  let idle: ReturnType<typeof setTimeout> | undefined;
  const state: { disposed: boolean } = { disposed: false };

  const mount = async () => {
    if (element || typeof document === 'undefined') return;
    const created = await createLazyToasterElement(id, options.parent, () => Boolean(element) || state.disposed);
    if (!created) return;
    element = created;
    mounts += 1;
  };

  const check = () => {
    const count = store.getAll().length;
    if (count > 0) {
      if (idle !== undefined) clearTimeout(idle);
      idle = undefined;
      void mount();
    } else if (element && options.removeAfterIdleMs) {
      idle ??= setTimeout(() => {
        idle = undefined;
        element?.remove();
        element = undefined;
      }, options.removeAfterIdleMs);
    }
  };
  const stop = store.subscribe(check);
  check();
  return {
    get mounted() {
      return element !== undefined;
    },
    get mounts() {
      return mounts;
    },
    dispose() {
      state.disposed = true;
      stop();
      if (idle !== undefined) clearTimeout(idle);
      element?.remove();
      element = undefined;
    },
  };
}
