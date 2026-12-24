/** Labels are collated once per parent and locale; later sorts read ranks. */
import type { WarPropertyGrid } from './war-property-grid.js';

type Ranks = ReadonlyMap<string, number>;

const caches = new WeakMap<WarPropertyGrid, Map<string, Ranks>>();

/** Labels the collator calls equal share a rank. */
function computeRanks(
  labels: readonly string[],
  collator: Intl.Collator,
): Ranks {
  const sorted = [...new Set(labels)].sort(collator.compare);
  const ranks = new Map<string, number>();
  let rank = 0;
  sorted.forEach((label, at) => {
    if (at && collator.compare(sorted[at - 1]!, label)) rank++;
    ranks.set(label, rank);
  });
  return ranks;
}

/** The rank of each of `labels`; `id` names their parent and collation. */
export function getLabelRanks(
  host: WarPropertyGrid,
  id: string,
  labels: readonly string[],
  collator: Intl.Collator,
): Ranks {
  let cache = caches.get(host);
  if (!cache) caches.set(host, (cache = new Map<string, Ranks>()));
  const known = cache.get(id);
  // A search only takes labels away, so the ranks still hold.
  if (known && labels.every((label) => known.has(label))) return known;
  const ranks = computeRanks(labels, collator);
  cache.set(id, ranks);
  return ranks;
}
