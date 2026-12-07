/** Accessibility helpers for WarCountdown: the published keyboard map and text builders. */

export interface WarCountdownKey {
  keys: string;
  action: 'toggle' | 'reset' | 'announce' | 'adjust' | 'dismiss';
  /** The attribute that turns the key on. */
  when: string;
}

/** Every key the countdown answers to (only with the `keys` attribute), for help screens. */
export const WAR_COUNTDOWN_KEYS: readonly WarCountdownKey[] = [
  { keys: 'Space, Enter', action: 'toggle', when: 'keys' },
  { keys: 'R', action: 'reset', when: 'keys' },
  { keys: 'I, ?', action: 'announce', when: 'keys' },
  { keys: '+, -', action: 'adjust', when: 'keys and key-step' },
  { keys: 'Escape', action: 'dismiss', when: 'hint' },
];

export type WarCountdownVerbosity = 'off' | 'brief' | 'verbose';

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
