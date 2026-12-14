/** Bounded pool of reusable elements: reset on release, reused on acquire. */
export interface WarToastPool<T> {
  acquire(): T;
  release(item: T): boolean;
  readonly size: number;
  readonly stats: { created: number; reused: number; discarded: number };
  clear(): void;
}

export function createToastPool<T>(options: {
  create: () => T;
  reset: (item: T) => void;
  max?: number;
}): WarToastPool<T> {
  const max = options.max ?? 32;
  const free: T[] = [];
  const stats = { created: 0, reused: 0, discarded: 0 };
  return {
    acquire() {
      const item = free.pop();
      if (item !== undefined) {
        stats.reused += 1;
        return item;
      }
      stats.created += 1;
      return options.create();
    },
    release(item) {
      options.reset(item);
      if (free.length >= max) {
        stats.discarded += 1;
        return false;
      }
      free.push(item);
      return true;
    },
    get size() {
      return free.length;
    },
    stats,
    clear() {
      free.length = 0;
    },
  };
}
