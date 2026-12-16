/** Remembers a value in `localStorage` under a key; storage may be missing or full. */
export function storageKey(
  prefix: string,
  key: string,
  scope?: string,
): string {
  return `${prefix}:${key}${scope ? `:${scope}` : ''}`;
}

export function readStored(
  storage: Pick<Storage, 'getItem'> | undefined,
  key: string,
): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeStored(
  storage: Pick<Storage, 'setItem' | 'removeItem'> | undefined,
  key: string,
  value: string | null,
): boolean {
  try {
    if (!storage) return false;
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function readJson<T>(
  storage: Pick<Storage, 'getItem'> | undefined,
  key: string,
): T | null {
  const raw = readStored(storage, key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
