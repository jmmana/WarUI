import type { WarSidebarItem, WarSidebarState } from './sidebar-model-types.js';

export const strings = (value: unknown): string[] | undefined =>
  Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === 'string')
    : undefined;

export const record = <T>(
  value: unknown,
  type: 'string' | 'number',
): Record<string, T> | undefined =>
  value && typeof value === 'object'
    ? Object.fromEntries(
        Object.entries(value).filter(([, entry]) => typeof entry === type),
      )
    : undefined;

/** Reads untrusted saved state, keeping only well-formed fields. */
export function parseState(text: string | null | undefined): WarSidebarState {
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(text ?? '{}') as Record<string, unknown>;
  } catch {
    return {};
  }
  if (!raw || typeof raw !== 'object') return {};
  const state: WarSidebarState = {};
  for (const key of [
    'expanded',
    'closedGroups',
    'favorites',
    'recent',
    'order',
    'hidden',
    'read',
  ] as const) {
    const value = strings(raw[key]);
    if (value) state[key] = value;
  }
  for (const key of [
    'collapsed',
    'pinned',
    'promoDismissed',
    'tourSeen',
  ] as const) {
    const value = raw[key];
    if (typeof value === 'boolean') state[key] = value;
  }
  for (const key of ['width', 'version'] as const) {
    const value = raw[key];
    if (typeof value === 'number') state[key] = value;
  }
  const usage = record<number>(raw['usage'], 'number');
  if (usage) state.usage = usage;
  const renamed = record<string>(raw['renamed'], 'string');
  if (renamed) state.renamed = renamed;
  return state;
}

/** Drops malformed, duplicated and cyclic entries instead of throwing. */
export function sanitizeItems(
  items: unknown,
  warnings: string[] = [],
): WarSidebarItem[] {
  const seen = new Set<string>();
  const walk = (list: unknown): WarSidebarItem[] => {
    if (!Array.isArray(list)) {
      if (list !== undefined) warnings.push('Items must be an array');
      return [];
    }
    const result: WarSidebarItem[] = [];
    for (const entry of list as Partial<WarSidebarItem>[]) {
      const separator = entry?.type === 'divider' || entry?.type === 'spacer';
      if (
        !entry ||
        (!separator &&
          (typeof entry.id !== 'string' || typeof entry.label !== 'string'))
      ) {
        warnings.push('Skipped an item without id or label');
        continue;
      }
      const id = entry.id ?? `${entry.type}-${seen.size}`;
      if (seen.has(id)) {
        warnings.push(`Skipped duplicate or cyclic item ${id}`);
        continue;
      }
      seen.add(id);
      result.push({
        ...(entry as WarSidebarItem),
        id,
        label: entry.label ?? '',
        ...(entry.children ? { children: walk(entry.children) } : {}),
      });
    }
    return result;
  };
  return walk(items);
}

/** Maps every item, depth first; returning `undefined` removes it. */
export function mapTree(
  items: readonly WarSidebarItem[],
  map: (item: WarSidebarItem) => WarSidebarItem | undefined,
): WarSidebarItem[] {
  return items.flatMap((item) => {
    const next = map(
      item.children ? { ...item, children: mapTree(item.children, map) } : item,
    );
    return next ? [next] : [];
  });
}

export function flatten(items: readonly WarSidebarItem[]): WarSidebarItem[] {
  return items.flatMap((item) => [item, ...flatten(item.children ?? [])]);
}

/** Ancestors and the item itself, or an empty list. */
export function pathTo(
  items: readonly WarSidebarItem[],
  match: (item: WarSidebarItem) => boolean,
): WarSidebarItem[] {
  for (const item of items) {
    if (match(item)) return [item];
    const below = pathTo(item.children ?? [], match);
    if (below.length) return [item, ...below];
  }
  return [];
}

/** Keeps matches and the parents that lead to them. */
export function filterTree(
  items: readonly WarSidebarItem[],
  match: (item: WarSidebarItem) => boolean,
): WarSidebarItem[] {
  return items.flatMap((item) => {
    if (item.type) return [];
    if (match(item)) return [item];
    const children = filterTree(item.children ?? [], match);
    return children.length ? [{ ...item, children }] : [];
  });
}

/** Sorts siblings, keeping each group together in its first-seen order. */
export function sortTree(
  items: readonly WarSidebarItem[],
  compare: (a: WarSidebarItem, b: WarSidebarItem) => number,
): WarSidebarItem[] {
  const groups = [...new Set(items.map((item) => item.group ?? ''))];
  return groups.flatMap((group) =>
    items
      .filter((item) => (item.group ?? '') === group)
      .sort(compare)
      .map((item) =>
        item.children
          ? { ...item, children: sortTree(item.children, compare) }
          : item,
      ),
  );
}
