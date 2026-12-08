import type { WarDropdownItem } from './war-dropdown.js';

const fold = (text: string, locale: string, accents: boolean): string =>
  (accents
    ? text.normalize('NFD').replace(/\p{M}/gu, '')
    : text
  ).toLocaleLowerCase(locale);

/** Rank of an item for a query: lower is better, -1 means no match. */
export function rankItem(
  item: WarDropdownItem,
  query: string,
  locale: string,
  ignoreAccents: boolean,
): number {
  const needle = fold(query.trim(), locale, ignoreAccents);
  if (!needle) return 0;
  const label = fold(item.label, locale, ignoreAccents);
  if (label.startsWith(needle)) return 0;
  if (label.includes(needle)) return 1;
  const words = [...(item.keywords ?? []), item.description ?? ''];
  return words.some((word) =>
    fold(word, locale, ignoreAccents).includes(needle),
  )
    ? 2
    : -1;
}

/** Readable key hint, for example `⌘ K` on a Mac and `Ctrl+K` elsewhere. */
export function shortcutLabel(
  shortcut: string,
  mac: boolean,
  names: Record<string, string> = {},
): string {
  const symbols: Record<string, string> = mac
    ? { mod: '⌘', shift: '⇧', alt: '⌥', ctrl: '⌃' }
    : { mod: 'Ctrl', shift: 'Shift', alt: 'Alt', ctrl: 'Ctrl' };
  return shortcut
    .split('+')
    .map(
      (key) =>
        names[key.toLowerCase()] ??
        symbols[key.toLowerCase()] ??
        (key.length === 1 ? key.toUpperCase() : key),
    )
    .join(mac ? ' ' : '+');
}

export function matchesShortcut(
  event: KeyboardEvent,
  shortcut: string,
  mac: boolean,
): boolean {
  const keys = shortcut.toLowerCase().split('+');
  const key = keys.pop();
  const mod = keys.includes('mod');
  return (
    event.key.toLowerCase() === key &&
    event.ctrlKey === (keys.includes('ctrl') || (mod && !mac)) &&
    event.metaKey === (mod && mac) &&
    event.altKey === keys.includes('alt') &&
    event.shiftKey === keys.includes('shift')
  );
}

export function findItem(
  items: readonly WarDropdownItem[],
  id: string,
): WarDropdownItem | undefined {
  for (const item of items) {
    if (item.id === id) return item;
    const child = item.children && findItem(item.children, id);
    if (child) return child;
  }
  return undefined;
}

export const valueOf = (item: WarDropdownItem): string => item.value ?? item.id;
