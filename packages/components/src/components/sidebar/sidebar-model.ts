export interface WarSidebarItem {
  id: string;
  label: string;
  href?: string;
  /** Section heading the item belongs to. */
  group?: string;
  /** Short text or emoji glyph; the `icon-{id}` slot replaces it. */
  icon?: string;
  image?: string;
  /** Rounds the image. */
  avatar?: boolean;
  /** Trailing text or count, for example "soon" or 12. */
  badge?: string | number;
  /** Status dot. */
  dot?: 'info' | 'success' | 'warning' | 'danger';
  /** Categorical colour slot, 1 to 6, from the theme palette. */
  color?: number;
  disabled?: boolean;
  hidden?: boolean;
  /** `divider` draws a line; `spacer` pushes the following items to the bottom. */
  type?: 'divider' | 'spacer';
  children?: readonly WarSidebarItem[];
  /** Children arrive from `loadChildren` on first expand. */
  lazy?: boolean;
  description?: string;
  tooltip?: string;
  loading?: boolean;
  /** 0 to 100. */
  progress?: number;
  error?: string;
  actions?: readonly WarSidebarAction[];
  /** Permission needed to use the item. */
  requires?: string;
  tags?: readonly string[];
  /** Label per language, for example `{ es: 'Inicio' }`. */
  labels?: Readonly<Record<string, string>>;
  /** Number shown after the label, formatted for the locale. */
  value?: number;
  currency?: string;
  unit?: string;
  date?: string | number | Date;
}

export interface WarSidebarAction {
  id: string;
  label: string;
  icon?: string;
  /** Key combination hint, for example "mod+n". */
  shortcut?: string;
}

export interface WarSidebarRoute {
  path: string;
  label?: string;
  icon?: string;
  group?: string;
  requires?: string;
  hidden?: boolean;
  children?: readonly WarSidebarRoute[];
}

/** Saved user choices; every field is optional so old data stays readable. */
export interface WarSidebarState {
  collapsed?: boolean;
  pinned?: boolean;
  width?: number;
  expanded?: string[];
  closedGroups?: string[];
  favorites?: string[];
  recent?: string[];
  usage?: Record<string, number>;
  order?: string[];
  hidden?: string[];
  renamed?: Record<string, string>;
  read?: string[];
  promoDismissed?: boolean;
  tourSeen?: boolean;
  version?: number;
}

const strings = (value: unknown): string[] | undefined =>
  Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === 'string')
    : undefined;

const record = <T>(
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

/** Builds the menu from a route table so the two never drift apart. */
export function fromRoutes(
  routes: readonly WarSidebarRoute[],
  base = '',
): WarSidebarItem[] {
  return routes
    .filter((route) => !route.hidden && !route.path.includes(':'))
    .map((route) => {
      const href = `${base}/${route.path}`
        .replace(/\/{2,}/g, '/')
        .replace(/(.)\/$/, '$1');
      const segment = route.path.split('/').filter(Boolean).at(-1) ?? 'home';
      return {
        id: href,
        href,
        label:
          route.label ??
          segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' '),
        ...(route.icon ? { icon: route.icon } : {}),
        ...(route.group ? { group: route.group } : {}),
        ...(route.requires ? { requires: route.requires } : {}),
        ...(route.children
          ? { children: fromRoutes(route.children, href) }
          : {}),
      };
    });
}

/** Turns flat rows with parent ids into a tree. */
export function fromRows<T>(
  rows: readonly T[],
  read: (row: T) => WarSidebarItem & { parentId?: string },
): WarSidebarItem[] {
  const mapped = rows.map(read);
  const build = (parent: string | undefined): WarSidebarItem[] =>
    mapped
      .filter((row) => row.parentId === parent)
      .map((row) => {
        const item: WarSidebarItem = { ...row };
        delete (item as { parentId?: string }).parentId;
        const children = build(item.id);
        return children.length ? { ...item, children } : item;
      });
  return build(undefined);
}

/**
 * Merges a newer menu definition with saved user choices: choices that point at
 * removed items are dropped and new items keep their place.
 */
export function mergeConfig(
  items: readonly WarSidebarItem[],
  saved: WarSidebarState,
  version: number,
): WarSidebarState {
  if (saved.version === version) return saved;
  const ids = new Set(flatten(items).map((item) => item.id));
  const keep = (list: string[] | undefined) =>
    (list ?? []).filter((id) => ids.has(id));
  return {
    ...saved,
    version,
    expanded: keep(saved.expanded),
    favorites: keep(saved.favorites),
    recent: keep(saved.recent),
    order: keep(saved.order),
    hidden: keep(saved.hidden),
  };
}

/** Which panels must collapse, lowest priority first, so the content fits. */
export function fitPanels(
  available: number,
  panels: readonly { width: number; collapsed: number; priority: number }[],
): boolean[] {
  const result = panels.map(() => false);
  let used = panels.reduce((sum, panel) => sum + panel.width, 0);
  const order = panels
    .map((_, index) => index)
    .sort((a, b) => (panels[a]?.priority ?? 0) - (panels[b]?.priority ?? 0));
  for (const index of order) {
    const panel = panels[index];
    if (used <= available || !panel) break;
    result[index] = true;
    used -= panel.width - panel.collapsed;
  }
  return result;
}

const accents: Record<string, string> = {
  a: 'á',
  e: 'é',
  i: 'í',
  o: 'ó',
  u: 'ú',
  c: 'ç',
  n: 'ñ',
};

/** Longer, accented text that shows clipping and untranslated strings. */
export function pseudo(text: string): string {
  const body = text.replace(
    /[aeioucn]/g,
    (letter) => accents[letter] ?? letter,
  );
  return `[${body}${'~'.repeat(Math.ceil(text.length * 0.4))}]`;
}

/** Shortens by whole graphemes. */
export function abbreviate(text: string, max: number, locale: string): string {
  const parts = [...new Intl.Segmenter(locale).segment(text)].map(
    (part) => part.segment,
  );
  return max > 0 && parts.length > max
    ? `${parts.slice(0, Math.max(1, max - 1)).join('')}…`
    : text;
}
