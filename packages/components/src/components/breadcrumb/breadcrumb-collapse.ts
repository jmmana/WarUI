import type { WarBreadcrumbItem } from './war-breadcrumb.js';

export interface CollapseOptions {
  maxItems: number;
  before: number;
  after: number;
  characterBudget: number;
}

export type CollapseEntry =
  | { kind: 'item'; item: WarBreadcrumbItem; index: number }
  | {
      kind: 'gap';
      hidden: readonly { item: WarBreadcrumbItem; index: number }[];
    };

/** Picks the items that stay visible and folds the others into one gap entry. */
export function collapseTrail(
  items: readonly WarBreadcrumbItem[],
  currentIndex: number,
  options: CollapseOptions,
): CollapseEntry[] {
  const all = items.map((item, index) => ({ item, index }));
  const toEntries = (hidden: Set<number>): CollapseEntry[] => {
    const entries: CollapseEntry[] = [];
    let gap: { item: WarBreadcrumbItem; index: number }[] | undefined;
    for (const entry of all) {
      if (hidden.has(entry.index)) {
        if (!gap) {
          gap = [];
          entries.push({ kind: 'gap', hidden: gap });
        }
        gap.push(entry);
      } else entries.push({ kind: 'item', ...entry });
    }
    return entries;
  };
  let target = items.length;
  if (options.maxItems > 0) target = Math.min(target, options.maxItems);
  const protectedAt = (entry: { item: WarBreadcrumbItem; index: number }) =>
    entry.index < options.before ||
    entry.index >= items.length - options.after ||
    entry.index === currentIndex ||
    entry.item.pinned === true;
  const candidates = all
    .filter((entry) => !protectedAt(entry))
    .sort(
      (a, b) =>
        (a.item.priority ?? 0) - (b.item.priority ?? 0) || a.index - b.index,
    );
  const hidden = new Set<number>();
  const visibleCount = () => items.length - hidden.size + (hidden.size ? 1 : 0);
  const chars = () =>
    all
      .filter((entry) => !hidden.has(entry.index))
      .reduce((sum, entry) => sum + entry.item.label.length, 0);
  const over = () =>
    visibleCount() > target ||
    (options.characterBudget > 0 && chars() > options.characterBudget);
  for (const entry of candidates) {
    if (!over()) break;
    hidden.add(entry.index);
  }
  // A single hidden item is not worth an ellipsis of the same size.
  if (
    hidden.size === 1 &&
    options.maxItems <= 0 &&
    options.characterBudget <= 0
  )
    hidden.clear();
  return toEntries(hidden);
}

/** Largest limit whose breakpoint is at or below the width. */
export function limitForWidth(
  limits: Readonly<Record<string, number>>,
  width: number,
): number | undefined {
  let best: number | undefined;
  let bestKey = -1;
  for (const [key, value] of Object.entries(limits)) {
    const at = Number(key);
    if (Number.isFinite(at) && at <= width && at > bestKey) {
      bestKey = at;
      best = value;
    }
  }
  return best;
}
