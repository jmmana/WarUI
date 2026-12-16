import type { WarEmptyState } from '../war-empty-state.js';

const keyOf = (host: WarEmptyState): string => {
  const key = typeof host.persistKey === 'string' ? host.persistKey.trim() : '';
  return key ? `war-empty-state:${key}` : '';
};

/** Stores or clears the dismissal under the `persistKey`. */
export function save(host: WarEmptyState, dismissed: boolean): void {
  const key = keyOf(host);
  if (!key) return;
  try {
    const storage = host.ownerDocument.defaultView?.localStorage;
    if (dismissed) storage?.setItem(key, 'true');
    else storage?.removeItem(key);
  } catch {
    // Dismissal remains available when storage is restricted.
  }
}

/** Whether a dismissal is stored under the `persistKey`. */
export function read(host: WarEmptyState): boolean {
  const key = keyOf(host);
  try {
    return (
      !!key &&
      host.ownerDocument.defaultView?.localStorage.getItem(key) === 'true'
    );
  } catch {
    return false;
  }
}
