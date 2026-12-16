/** Saves the open state under the storage key; a blocked store is ignored. */
export function save(
  view: Window | null,
  key: string,
  open: boolean,
): void {
  try {
    view?.localStorage.setItem(key, String(open));
  } catch {
    /* A blocked store leaves disclosure behaviour available. */
  }
}
