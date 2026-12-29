/** Where the state is kept: the built-in adapters (PROP-A27-F07). */
import type {
  WarPropertyGridApiOptions,
  WarStateStorageAdapter,
} from './api-types.js';

const memory = new Map<string, string>();

/** Lives as long as the page. */
export const memoryStateStorage: WarStateStorageAdapter = {
  get: (key) => memory.get(key),
  set: (key, value) => void memory.set(key, value),
  remove: (key) => void memory.delete(key),
};

/** Reads `window` only when used: it may be missing or blocked, and throws. */
const createWebStorage = (
  name: 'localStorage' | 'sessionStorage',
): WarStateStorageAdapter => ({
  get: (key) => globalThis[name].getItem(key),
  set: (key, value) => globalThis[name].setItem(key, value),
  remove: (key) => globalThis[name].removeItem(key),
});

/** The adapter the options ask for. */
export function getStorage({
  stateStorage = 'localStorage',
}: WarPropertyGridApiOptions): WarStateStorageAdapter {
  if (typeof stateStorage !== 'string') return stateStorage;
  return stateStorage === 'memory'
    ? memoryStateStorage
    : createWebStorage(stateStorage);
}
