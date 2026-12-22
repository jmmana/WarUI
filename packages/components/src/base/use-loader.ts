/** Downloads a module of optional code on the first sign of use of a component. */
import { devWarn } from './dev-warn.js';

const USE_EVENTS = ['pointerover', 'pointerdown', 'focusin'] as const;

export interface UseLoader<T> {
  /** The code, when it can be used without waiting. */
  get(): T | undefined;
  /** Registers the statically imported code, for the entries that load everything. */
  set(provided: T): void;
  /** Downloads the code once. Never rejects; after a failure the next call tries again. */
  load(): Promise<T | undefined>;
  /** Starts the download when the pointer or focus reaches `target`. */
  loadOnUse(target: EventTarget): void;
}

/** Creates the loader of one optional module; `tag` names the component in warnings. */
export function createUseLoader<T>(
  importCode: () => Promise<T>,
  tag: string,
): UseLoader<T> {
  let code: T | undefined;
  let pending: Promise<T | undefined> | undefined;
  const load = (): Promise<T | undefined> => {
    if (code) return Promise.resolve(code);
    return (pending ??= importCode()
      .then(
        (module) => (code ??= module),
        (error: unknown) => {
          devWarn(tag, `optional code failed to load: ${String(error)}`);
          return undefined;
        },
      )
      .finally(() => (pending = undefined)));
  };
  const handleUse = (): void => void load();
  return {
    get: () => code,
    set: (provided) => void (code = provided),
    load,
    loadOnUse(target) {
      // The same function each time, so repeated calls add one listener.
      for (const type of USE_EVENTS)
        target.addEventListener(type, handleUse, { passive: true });
    },
  };
}
