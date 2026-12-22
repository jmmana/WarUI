/** Accessibility helpers for WarIconButton: the published keyboard map and text builders. */

export interface WarIconButtonKey {
  /** Key combination as shown in help screens. */
  keys: string;
  /** What the key does. */
  action: 'activate' | 'dismiss' | 'secondary' | 'longpress' | 'shortcut';
  /** The attribute that turns the key on, or `always`. */
  when: string;
}

/** Every key the button answers to, for help screens. A key is only taken from the browser when listed here. */
export const WAR_ICON_BUTTON_KEYS: readonly WarIconButtonKey[] = [
  { keys: 'Enter, Space', action: 'activate', when: 'always' },
  { keys: 'Escape', action: 'dismiss', when: 'always' },
  { keys: 'Shift+F10, ContextMenu', action: 'secondary', when: 'secondary' },
  { keys: 'Alt+Enter', action: 'longpress', when: 'long-press' },
  { keys: 'shortcut attribute', action: 'shortcut', when: 'shortcut' },
];

export type WarIconButtonVerbosity = 'off' | 'brief' | 'verbose';

/** Joins the non-empty parts into one readable sentence. @exception default-path */
export function joinParts(
  parts: readonly (string | undefined | false)[],
): string {
  return parts
    .map((p) => (typeof p === 'string' ? p.trim() : ''))
    .filter(Boolean)
    .join(', ');
}

/** Merges a burst of messages into one, dropping repeats in order. */
export function mergeBurst(messages: readonly string[]): string {
  return [...new Set(messages.map((m) => m.trim()).filter(Boolean))].join('. ');
}
