/** `history.keyboard`: the keys that undo and redo. */
import { devWarn } from '../../base/dev-warn.js';
import { getHelpShortcuts } from './help-shortcuts.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import type { WarPropertyKeyMap } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Direction = 'undo' | 'redo';

/** `mod` is Ctrl or Cmd. */
interface Shortcut {
  readonly key: string;
  readonly mods: ReadonlySet<string>;
}

const DEFAULTS: WarPropertyKeyMap = {
  undo: 'Mod+Z',
  redo: ['Mod+Y', 'Mod+Shift+Z'],
};

const NAMES: Record<string, string> = {
  mod: 'mod',
  ctrl: 'ctrl',
  control: 'ctrl',
  meta: 'meta',
  cmd: 'meta',
  alt: 'alt',
  shift: 'shift',
};

const warned = new Set<unknown>();

/** `Mod+Shift+Z` as its key and modifiers; undefined when it says neither. */
function parseShortcut(text: unknown): Shortcut | undefined {
  // The key may be `+` itself.
  const parts = typeof text === 'string' ? text.split(/\+(?!$)/) : [];
  const key = parts.pop()?.trim().toLowerCase();
  const mods = parts.map((part) => NAMES[part.trim().toLowerCase()]);
  const isOne = key === '+' || !key?.includes('+');
  if (key && isOne && !NAMES[key] && mods.every(Boolean))
    return { key, mods: new Set(mods as string[]) };
  if (!warned.has(text)) {
    warned.add(text);
    devWarn('war-property-grid', `"${String(text)}" is not a key shortcut.`);
  }
  return undefined;
}

/** The shortcuts of one direction; none when the keyboard is off. */
function getShortcuts(host: WarPropertyGrid, direction: Direction): Shortcut[] {
  const { keyboard = true } = getHistoryOptions(host);
  if (!keyboard || !hasHistory(host)) return [];
  const map = typeof keyboard === 'object' ? keyboard : DEFAULTS;
  return [map[direction] ?? []]
    .flat()
    .map(parseShortcut)
    .filter((one) => one !== undefined);
}

/**
 * True when the key typed is the one asked. A layout without Latin letters is
 * also read by the place of the key.
 */
function isKey(event: KeyboardEvent, key: string): boolean {
  const typed = event.key.toLowerCase();
  if (typed === key) return true;
  const isForeign = typed.length === 1 && typed.charCodeAt(0) > 0x24f;
  return isForeign && event.code.toLowerCase() === `key${key}`;
}

function isPressed(event: KeyboardEvent, { key, mods }: Shortcut): boolean {
  const { ctrlKey, metaKey, altKey, shiftKey } = event;
  const isMain = mods.has('mod')
    ? ctrlKey || metaKey
    : ctrlKey === mods.has('ctrl') && metaKey === mods.has('meta');
  return (
    isMain &&
    altKey === mods.has('alt') &&
    shiftKey === mods.has('shift') &&
    isKey(event, key)
  );
}

/** True when the key pressed is the shortcut written in `text`. */
export function isShortcut(event: KeyboardEvent, text: string): boolean {
  const one = parseShortcut(text);
  return one !== undefined && isPressed(event, one);
}

/** What the key pressed asks for; undefined for any other key. */
export function getHistoryKey(
  host: WarPropertyGrid,
  event: KeyboardEvent,
): Direction | undefined {
  return (['undo', 'redo'] as const).find((direction) =>
    getShortcuts(host, direction).some((one) => isPressed(event, one)),
  );
}

/** `aria-keyshortcuts`, with the modifier names of this platform. */
export function formatKeyShortcuts(host: WarPropertyGrid): string {
  const isApple = /Mac|iPhone|iPad/.test(navigator.platform);
  const names: Record<string, string> = {
    mod: isApple ? 'Meta' : 'Control',
    ctrl: 'Control',
    meta: 'Meta',
    alt: 'Alt',
    shift: 'Shift',
  };
  const format = ({ key, mods }: Shortcut) =>
    [
      ...[...mods].map((mod) => names[mod]),
      key.length === 1
        ? key.toUpperCase()
        : key[0]!.toUpperCase() + key.slice(1),
    ].join('+');
  const help = getHelpShortcuts(host).map(([, keys]) => parseShortcut(keys));
  return [
    ...getShortcuts(host, 'undo'),
    ...getShortcuts(host, 'redo'),
    ...help.filter((one) => one !== undefined),
  ]
    .map(format)
    .join(' ');
}
