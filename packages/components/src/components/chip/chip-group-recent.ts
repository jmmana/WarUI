import {
  type WarChipRecent,
  getChipGroupText,
  isChipGroupRecord,
} from './chip-group-model.js';
import { emitChipGroupEvent } from './chip-group-items.js';
import type { WarChipGroupHost } from './chip-group-host.js';

/** Create chip group recent. */
export function createChipGroupRecent(
  host: WarChipGroupHost,
  entry: unknown,
): WarChipRecent | undefined {
  const plain = getChipGroupText(entry);
  if (plain !== undefined) return { value: plain, label: plain, pinned: false };
  if (!isChipGroupRecord(entry)) return undefined;
  const label = getChipGroupText(entry.label) ?? getChipGroupText(entry.value);
  if (label === undefined) return undefined;
  return {
    value: getChipGroupText(entry.value) ?? label,
    label,
    pinned: entry.pinned === true,
    ...('data' in entry ? { data: entry.data } : {}),
  };
}

/** Merges duplicates, puts pinned entries first and applies `max-recent`. */
export function parseChipGroupRecents(
  host: WarChipGroupHost,
  list: unknown,
): WarChipRecent[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const entries: WarChipRecent[] = [];
  for (const item of list) {
    const entry = createChipGroupRecent(host, item);
    if (!entry || seen.has(entry.value)) continue;
    seen.add(entry.value);
    entries.push(entry);
  }
  const pinned = entries.filter((entry) => entry.pinned);
  const rest = entries.filter((entry) => !entry.pinned);
  return [
    ...pinned,
    ...rest.slice(0, Math.max(0, host.maxRecent - pinned.length)),
  ];
}

/** Adds (or moves to the front) a recent entry. Returns false when it is invalid or the list is full of pinned entries. */
export function applyChipGroupRecentAdd(
  host: WarChipGroupHost,
  entry: unknown,
): boolean {
  const added = createChipGroupRecent(host, entry);
  if (!added) return false;
  const previous = host.recent.find((other) => other.value === added.value);
  const next = parseChipGroupRecents(host, [
    { ...added, pinned: previous?.pinned ?? added.pinned },
    ...host.recent.filter((other) => other.value !== added.value),
  ]);
  if (!next.some((other) => other.value === added.value)) return false;
  host.recent = next;
  emitChipGroupEvent(host, 'recent-change', {
    recent: [...next],
    reason: 'add',
  });
  host.emitInteraction('recent-add');
  return true;
}

/** Removes a recent entry by value. Returns false when it is not there. */
export function applyChipGroupRecentRemove(
  host: WarChipGroupHost,
  value: string,
): boolean {
  if (!host.recent.some((entry) => entry.value === value)) return false;
  host.recent = host.recent.filter((entry) => entry.value !== value);
  emitChipGroupEvent(host, 'recent-change', {
    recent: [...host.recent],
    reason: 'remove',
  });
  host.emitInteraction('recent-remove');
  return true;
}

/** Pins or unpins a recent entry; pinned entries are listed first and never dropped by the limit. */
export function applyChipGroupRecentPin(
  host: WarChipGroupHost,
  value: string,
  pinned = true,
): boolean {
  const entry = host.recent.find((other) => other.value === value);
  if (!entry) return false;
  if (entry.pinned === pinned) return true;
  host.recent = parseChipGroupRecents(
    host,
    host.recent.map((other) =>
      other === entry ? { ...other, pinned } : other,
    ),
  );
  emitChipGroupEvent(host, 'recent-change', {
    recent: [...host.recent],
    reason: pinned ? 'pin' : 'unpin',
  });
  host.emitInteraction('recent-pin');
  return true;
}
