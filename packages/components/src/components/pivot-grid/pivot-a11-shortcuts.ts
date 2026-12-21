/* ------------------------- F17 shortcut registry -------------------- */

export interface WarPivotGridShortcutBinding {
  action: string;
  key: string;
  area: string;
}


export const DEFAULT_SHORTCUTS: readonly WarPivotGridShortcutBinding[] = [
  { action: 'contextMenu', key: 'Shift+F10', area: 'Menu' },
  { action: 'contextMenuKey', key: 'ContextMenu', area: 'Menu' },
  { action: 'expandSiblings', key: '*', area: 'Hierarchy' },
  { action: 'toggle', key: 'Enter', area: 'Hierarchy' },
  { action: 'gridStart', key: 'Ctrl+Home', area: 'Navigation' },
  { action: 'gridEnd', key: 'Ctrl+End', area: 'Navigation' },
  { action: 'rowStart', key: 'Home', area: 'Navigation' },
  { action: 'rowEnd', key: 'End', area: 'Navigation' },
  { action: 'pageDown', key: 'PageDown', area: 'Navigation' },
  { action: 'pageUp', key: 'PageUp', area: 'Navigation' },
  { action: 'openFilter', key: 'Alt+ArrowDown', area: 'Filtering' },
  { action: 'help', key: 'Shift+?', area: 'Help' },
];


/** Tells whether a key event is a printable character key. */
export function isCharacterKey(key: string): boolean {
  const last = key.split('+').pop() as string;
  return !/\+/.test(key) && last.length === 1;
}


export class WarPivotGridShortcuts {
  private map = new Map<string, string>();
  constructor(
    overrides: Record<string, string> = {},
    readonly allowCharacters = false,
  ) {
    for (const b of DEFAULT_SHORTCUTS) {
      if (!allowCharacters && isCharacterKey(b.key)) continue;
      this.map.set(b.action, b.key);
    }
    for (const [a, k] of Object.entries(overrides)) this.remap(a, k);
  }

  /** Returns an error text when the remap conflicts; the binding is not changed. */
  remap(action: string, key: string): string | undefined {
    if (!this.allowCharacters && isCharacterKey(key))
      return `Single-character shortcut ${key} needs a modifier`;
    for (const [a, k] of this.map)
      if (k === key && a !== action)
        return `Shortcut ${key} is already used by ${a}`;
    this.map.set(action, key);
    return undefined;
  }

  actionFor(key: string): string | undefined {
    for (const [a, k] of this.map) if (k === key) return a;
    return undefined;
  }

  bindings(): WarPivotGridShortcutBinding[] {
    return [...this.map].map(([action, key]) => ({
      action,
      key,
      area:
        DEFAULT_SHORTCUTS.find((b) => b.action === action)?.area ?? 'Custom',
    }));
  }

  /** Grouped by area, generated from the live configuration. */
  grouped(): Record<string, WarPivotGridShortcutBinding[]> {
    const g: Record<string, WarPivotGridShortcutBinding[]> = {};
    for (const b of this.bindings()) (g[b.area] ??= []).push(b);
    return g;
  }
}


/** Returns the readable name of a keyboard shortcut. */
export function getKeyName(e: {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}): string {
  const mods = [
    e.ctrlKey || e.metaKey ? 'Ctrl' : '',
    e.altKey ? 'Alt' : '',
    e.shiftKey && e.key.length > 1 ? 'Shift' : '',
    e.shiftKey && e.key.length === 1 && !/[A-Za-z]/.test(e.key) ? 'Shift' : '',
  ].filter(Boolean);
  return [...mods, e.key].join('+');
}
