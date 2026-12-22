import type { WarSidebarItem, WarSidebarState } from './sidebar-model-types.js';
import { flatten } from './sidebar-model-tree.js';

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

export const accents: Record<string, string> = {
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
