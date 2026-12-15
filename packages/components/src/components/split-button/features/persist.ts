/**
 * Persistence of the promoted entry in browser storage.
 * Roadmap IDs: none in source (properties persistSelectionKey, storageType).
 */
import type { WarSplitButton } from '../war-split-button.js';

const storage = (host: WarSplitButton): Storage | undefined => {
  try {
    return host.storageType === 'session' ? sessionStorage : localStorage;
  } catch {
    return undefined;
  }
};

/** Reads the stored entry id; the promoted entry follows it. */
export function restore(host: WarSplitButton): void {
  host.promoteOnSelect = true;
  host.selectedItemId =
    storage(host)?.getItem(`war-split:${host.persistSelectionKey}`) ??
    host.selectedItemId;
}

export function save(host: WarSplitButton): void {
  if (host.persistSelectionKey)
    storage(host)?.setItem(
      `war-split:${host.persistSelectionKey}`,
      host.selectedItemId,
    );
}
