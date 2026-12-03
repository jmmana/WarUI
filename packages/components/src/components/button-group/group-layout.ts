/** Pure helpers of WarButtonGroup: corner positions, overflow and attribute inheritance. */

export type WarGroupPosition = 'first' | 'middle' | 'last' | 'only';

/** Position of each of `count` joined items (negative or NaN counts give none). */
export function positionsFor(count: number): WarGroupPosition[] {
  const total = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  return Array.from({ length: total }, (_, index) =>
    total === 1
      ? 'only'
      : index === 0
        ? 'first'
        : index === total - 1
          ? 'last'
          : 'middle',
  );
}

export interface OverflowItem {
  width: number;
  priority: number;
}

const finite = (value: number, fallback = 0): number =>
  Number.isFinite(value) ? Math.max(0, value) : fallback;

/**
 * Chooses the items to move into the overflow menu. Items with the lowest
 * priority leave first (ties: the last in order leaves first). The menu
 * trigger (`moreWidth`) and `reserve` are accounted for, and one item always
 * stays visible. Returns the hidden indices.
 */
export function overflowIndices(
  items: readonly OverflowItem[],
  available: number,
  moreWidth: number,
  gap = 0,
  reserve = 0,
): Set<number> {
  const hidden = new Set<number>();
  if (items.length <= 1 || !Number.isFinite(available) || available <= 0) {
    return hidden;
  }
  const space = finite(gap);
  const widthOf = (): number => {
    const visible = items.filter((_, index) => !hidden.has(index));
    const sum = visible.reduce((total, item) => total + finite(item.width), 0);
    const more = hidden.size > 0 ? finite(moreWidth) + space : 0;
    return sum + space * Math.max(0, visible.length - 1) + more + finite(reserve);
  };
  const order = items
    .map((item, index) => ({ index, priority: item.priority }))
    .sort(
      (a, b) =>
        (Number.isFinite(a.priority) ? a.priority : 0) -
          (Number.isFinite(b.priority) ? b.priority : 0) || b.index - a.index,
    );
  for (const { index } of order) {
    if (widthOf() <= available || items.length - hidden.size <= 1) break;
    hidden.add(index);
  }
  return hidden;
}

/** Attributes a group applied to a child, so the child's own values win. */
export type AppliedAttributes = WeakMap<Element, Map<string, string>>;

/**
 * Applies `wanted` attributes to `child` unless the child sets its own value
 * (an attribute that is not the one the group applied). A value equal to the
 * child's reflected default (`defaults`, for example `size="md"`) counts as
 * unset. `undefined` removes a value the group applied earlier.
 */
export function syncInherited(
  child: Element,
  wanted: Readonly<Record<string, string | undefined>>,
  applied: AppliedAttributes,
  defaults: Readonly<Record<string, string>> = {},
): void {
  const mine = applied.get(child) ?? new Map<string, string>();
  applied.set(child, mine);
  for (const [name, value] of Object.entries(wanted)) {
    const current = child.getAttribute(name);
    const previous = mine.get(name);
    if (current !== null && current !== previous && current !== defaults[name]) {
      mine.delete(name);
      continue;
    }
    if (value === undefined) {
      if (previous !== undefined && current === previous) child.removeAttribute(name);
      mine.delete(name);
    } else {
      if (current !== value) child.setAttribute(name, value);
      mine.set(name, value);
    }
  }
}

/** Removes the attributes a group applied to a child that leaves the group. */
export function releaseInherited(child: Element, applied: AppliedAttributes): void {
  for (const [name, value] of applied.get(child) ?? []) {
    if (child.getAttribute(name) === value) child.removeAttribute(name);
  }
  applied.delete(child);
}

/** Priority of a child for overflow (`data-priority`, higher stays longer). */
export function priorityOf(element: Element): number {
  const value = Number(element.getAttribute('data-priority'));
  return Number.isFinite(value) ? value : 0;
}
