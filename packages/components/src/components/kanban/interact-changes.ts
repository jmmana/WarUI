/** Where an item sits in a list: after which item, so it can be put back there. */
interface Slot<T> {
  readonly item: T;
  readonly prevId: string | null;
  readonly index: number;
}

/** One item before and after a change; null when it did not exist on that side. */
export interface Entry<T> {
  readonly id: string;
  readonly before: Slot<T> | null;
  readonly after: Slot<T> | null;
}

type Identified = { readonly id: string };

/** Returns where the item with `id` sits, or null when it is not in the list. */
function getSlot<T extends Identified>(
  list: readonly T[],
  id: string,
): Slot<T> | null {
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) return null;
  return { item: list[index]!, prevId: list[index - 1]?.id ?? null, index };
}

/** Records what a change did to the items with the given ids. */
export function createChangeEntries<T extends Identified>(
  before: readonly T[],
  after: readonly T[],
  ids: readonly string[],
): Entry<T>[] {
  return ids.map((id) => ({
    id,
    before: getSlot(before, id),
    after: getSlot(after, id),
  }));
}

/** Puts the changed items where one side of the change has them, leaving the rest alone. */
export function applyEntries<T extends Identified>(
  list: readonly T[],
  entries: readonly Entry<T>[],
  side: 'before' | 'after',
): T[] {
  const ids = new Set(entries.map((entry) => entry.id));
  const next = list.filter((item) => !ids.has(item.id));
  const slots = entries
    .flatMap((entry) => entry[side] ?? [])
    .sort((a, b) => a.index - b.index);
  for (const { item, prevId, index } of slots) {
    const previous = next.findIndex((other) => other.id === prevId);
    // When the neighbour is gone, the old position is the best anchor left.
    const fallback = Math.min(index, next.length);
    const at = prevId === null ? 0 : previous < 0 ? fallback : previous + 1;
    next.splice(at, 0, item);
  }
  return next;
}
