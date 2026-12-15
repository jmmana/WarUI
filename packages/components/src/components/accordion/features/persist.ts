const storeOf = (kind: 'local' | 'session'): Storage =>
  kind === 'session' ? sessionStorage : localStorage;

/** Saves the open values under the storage key; storage may be unavailable or full. */
export function save(
  kind: 'local' | 'session',
  key: string,
  open: string[],
): void {
  try {
    storeOf(kind).setItem(key, JSON.stringify(open));
  } catch {
    // Storage can be unavailable or full.
  }
}

/** The open values stored under the key, or null. */
export function load(kind: 'local' | 'session', key: string): string[] | null {
  try {
    const raw = storeOf(kind).getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : null;
  } catch {
    return null;
  }
}
