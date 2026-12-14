export interface ShortcutEntry {
  readonly keys: string;
  readonly action: string;
  readonly group:
    | 'Navigation'
    | 'Selection'
    | 'Editing'
    | 'Clipboard'
    | 'Sorting and filtering';
}

/** Default keyboard map. `Mod` is Ctrl on Windows and Linux and Command on macOS. */
export const GRID_SHORTCUTS: readonly ShortcutEntry[] = [
  {
    keys: 'ArrowUp ArrowDown ArrowLeft ArrowRight',
    action: 'Move to the neighbouring cell',
    group: 'Navigation',
  },
  { keys: 'Home', action: 'First cell of the row', group: 'Navigation' },
  { keys: 'End', action: 'Last cell of the row', group: 'Navigation' },
  { keys: 'Mod+Home', action: 'First cell of the grid', group: 'Navigation' },
  { keys: 'Mod+End', action: 'Last cell of the grid', group: 'Navigation' },
  { keys: 'PageDown', action: 'One page down', group: 'Navigation' },
  { keys: 'Space', action: 'Select or deselect the row', group: 'Selection' },
  {
    keys: 'Shift+ArrowDown',
    action: 'Extend the selection',
    group: 'Selection',
  },
  { keys: 'Mod+A', action: 'Select all', group: 'Selection' },
  { keys: 'Enter', action: 'Start editing the cell', group: 'Editing' },
  {
    keys: 'F2',
    action: 'Edit the cell and keep its content',
    group: 'Editing',
  },
  { keys: 'Escape', action: 'Cancel the edit', group: 'Editing' },
  { keys: 'Delete', action: 'Clear the selected cells', group: 'Editing' },
  { keys: 'Mod+Z', action: 'Undo', group: 'Editing' },
  { keys: 'Mod+C', action: 'Copy', group: 'Clipboard' },
  { keys: 'Mod+V', action: 'Paste', group: 'Clipboard' },
  {
    keys: 'Enter',
    action: 'Sort by the focused header',
    group: 'Sorting and filtering',
  },
  {
    keys: 'Alt+ArrowDown',
    action: 'Open the column menu',
    group: 'Sorting and filtering',
  },
];

const SYMBOLS: Record<string, string> = {
  Mod: '\u2318',
  Alt: '\u2325',
  Shift: '\u21e7',
  ArrowUp: '\u2191',
  ArrowDown: '\u2193',
  ArrowLeft: '\u2190',
  ArrowRight: '\u2192',
};

/** Text of a shortcut for a platform: symbols on macOS, words elsewhere. */
export function formatShortcutKeys(
  keys: string,
  platform: 'mac' | 'other',
): string {
  return keys
    .split(' ')
    .map((combo) =>
      combo
        .split('+')
        .map((k) =>
          platform === 'mac'
            ? (SYMBOLS[k] ?? k)
            : k === 'Mod'
              ? 'Ctrl'
              : k.startsWith('Arrow')
                ? k.slice(5)
                : k,
        )
        .join(platform === 'mac' ? '' : '+'),
    )
    .join(' ');
}

/** Groups entries for display, optionally keeping those whose text contains the query. */
export function groupShortcuts(
  query = '',
  entries: readonly ShortcutEntry[] = GRID_SHORTCUTS,
): Map<string, ShortcutEntry[]> {
  const needle = query.trim().toLowerCase();
  const out = new Map<string, ShortcutEntry[]>();
  for (const entry of entries) {
    if (
      needle &&
      !`${entry.action} ${entry.keys}`.toLowerCase().includes(needle)
    )
      continue;
    const list = out.get(entry.group) ?? [];
    list.push(entry);
    out.set(entry.group, list);
  }
  return out;
}

/** True for the key that opens the help dialog (Shift+? or Mod+/). */
export function isHelpShortcut(
  event: Pick<KeyboardEvent, 'key' | 'shiftKey' | 'ctrlKey' | 'metaKey'>,
): boolean {
  return (
    (event.key === '?' && !event.ctrlKey && !event.metaKey) ||
    (event.key === '/' && (event.ctrlKey || event.metaKey))
  );
}
