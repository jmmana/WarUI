import type { CardAction, Shortcut } from './card-actions-types.js';

export const KINDS = ['button', 'link', 'toggle', 'switch'] as const;
// Browser and screen reader owned combinations are never bound.
export const RESERVED = new Set('tnwqrlhjdfpo'.split(''));
export const RESERVED_FUNCTION = new Set([
  'f1',
  'f3',
  'f5',
  'f6',
  'f11',
  'f12',
]);

/** Parses `E`, `Alt+E`, `Mod+S` or `Shift+F2`; returns undefined for invalid or reserved shortcuts. */
export function parseShortcut(value: unknown): Shortcut | undefined {
  if (typeof value !== 'string') return undefined;
  const { key, parts } = computeParts(value);
  if (
    !key ||
    (!(key.length === 1 && key !== ' ') && !/^f([1-9]|1[0-2])$/.test(key))
  )
    return undefined;
  const out: Shortcut = {
    key,
    ctrl: false,
    alt: false,
    shift: false,
    meta: false,
    mod: false,
    label: '',
    aria: '',
  };
  for (const part of parts) {
    switch (part.toLowerCase()) {
      case 'ctrl':
      case 'control':
        out.ctrl = true;
        break;
      case 'alt':
      case 'option':
        out.alt = true;
        break;
      case 'shift':
        out.shift = true;
        break;
      case 'meta':
      case 'cmd':
      case 'command':
        out.meta = true;
        break;
      case 'mod':
        out.mod = true;
        break;
      default:
        return undefined;
    }
  }
  const command = out.ctrl || out.meta || out.mod;
  if (command && !out.alt && (RESERVED.has(key) || RESERVED_FUNCTION.has(key)))
    return undefined;
  if (RESERVED_FUNCTION.has(key) && !command && !out.alt && !out.shift)
    return undefined;
  return computeNames(out, key);
}

/** Computes parts for parseShortcut. */
function computeParts(value: string) {
  const parts = value
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  const key = parts.pop()?.toLowerCase();
  return { key, parts };
}

/** Computes names for parseShortcut. */
function computeNames(out: Shortcut, key: string) {
  const names = [
    out.mod || out.ctrl ? 'Ctrl' : '',
    out.meta ? 'Meta' : '',
    out.alt ? 'Alt' : '',
    out.shift ? 'Shift' : '',
  ].filter(Boolean);
  const shown = key.length === 1 ? key.toUpperCase() : key.toUpperCase();
  out.label = [...names, shown].join('+');
  out.aria = [...names.map((n) => (n === 'Ctrl' ? 'Control' : n)), shown].join(
    '+'
  );
  return out;
}

/** Gets editable. */
export function getEditable(node: unknown): boolean {
  if (!(node instanceof HTMLElement)) return false;
  return (
    node.isContentEditable ||
    node.getAttribute('contenteditable') === '' ||
    node.getAttribute('contenteditable') === 'true' ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(node.tagName)
  );
}

/** Gets matches. */
export function getMatches(event: KeyboardEvent, shortcut: Shortcut): boolean {
  if (event.key.toLowerCase() !== shortcut.key) return false;
  const letter = /^[a-z]$/.test(shortcut.key) || shortcut.key.length > 1;
  const command = shortcut.mod
    ? event.ctrlKey || event.metaKey
    : event.ctrlKey === shortcut.ctrl && event.metaKey === shortcut.meta;
  if (shortcut.mod && (shortcut.ctrl || shortcut.meta)) return false;
  return (
    command &&
    event.altKey === shortcut.alt &&
    (!letter || event.shiftKey === shortcut.shift)
  );
}

/** Gets kind of. */
export const getKindOf = (action: CardAction): (typeof KINDS)[number] =>
  (KINDS as readonly string[]).includes(action.actionType ?? '')
    ? (action.actionType as (typeof KINDS)[number])
    : action.href !== undefined && action.actionType === undefined
      ? 'link'
      : 'button';
