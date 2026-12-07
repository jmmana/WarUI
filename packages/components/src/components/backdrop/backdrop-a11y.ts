/** Accessibility helpers for WarBackdrop: the published keyboard map and burst merging. */

export interface WarBackdropKey {
  keys: string;
  action: 'dismiss' | 'trap' | 'swipe' | 'activate';
  /** The attribute that turns the key on. */
  when: string;
}

/** Every key the layer answers to, for help screens. */
export const WAR_BACKDROP_KEYS: readonly WarBackdropKey[] = [
  { keys: 'Escape', action: 'dismiss', when: 'dismiss-on-escape or modal' },
  { keys: 'Tab, Shift+Tab', action: 'trap', when: 'trap-focus or modal' },
  { keys: 'Arrow keys (the swipe direction)', action: 'swipe', when: 'swipe' },
  {
    keys: 'Enter, Space',
    action: 'activate',
    when: 'close, cancel, retry and tour buttons',
  },
];

export type WarBackdropVerbosity = 'off' | 'brief' | 'verbose';

/** Arrow key that stands for each swipe direction (`any` accepts all four). */
export const SWIPE_KEYS: Record<string, readonly string[]> = {
  up: ['ArrowUp'],
  down: ['ArrowDown'],
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  any: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
};

/** Merges a burst of messages into one, dropping repeats in order. */
export function mergeBurst(messages: readonly string[]): string {
  return [...new Set(messages.map((m) => m.trim()).filter(Boolean))].join('. ');
}

/** Joins the non-empty parts into one readable sentence. */
export function joinParts(
  parts: readonly (string | undefined | false)[],
): string {
  return parts
    .map((p) => (typeof p === 'string' ? p.trim() : ''))
    .filter(Boolean)
    .join(', ');
}
