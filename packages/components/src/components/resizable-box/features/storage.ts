import type { WarResizableBoxSize } from '../war-resizable-box.js';

const key = (name: string) => `war-resizable-box:${name}`;

/** The saved size under a storage key, if there is a valid one. */
export function restore(name: string): WarResizableBoxSize | null {
  try {
    const saved = JSON.parse(
      localStorage.getItem(key(name)) ?? 'null',
    ) as WarResizableBoxSize | null;
    if (saved && Number.isFinite(saved.width) && Number.isFinite(saved.height))
      return { width: saved.width, height: saved.height };
  } catch {
    // A broken saved value is ignored.
  }
  return null;
}

/** Saves a size under a storage key. */
export function save(name: string, size: WarResizableBoxSize): void {
  try {
    localStorage.setItem(key(name), JSON.stringify(size));
  } catch {
    // Storage may be blocked.
  }
}

/** Removes the saved size. */
export function clear(name: string): void {
  try {
    localStorage.removeItem(key(name));
  } catch {
    // Storage may be blocked.
  }
}
