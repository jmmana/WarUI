
export const TRANSITIONS = ['fade', 'slide', 'scale', 'none'] as const;

export const FOOTER_BEHAVIORS = ['lift', 'hide'] as const;

export const VIEWPORT_MODES = ['layout', 'visual', 'stable'] as const;

export const SCROLL_BEHAVIORS = ['smooth', 'auto'] as const;

export const DIRECTIONS = ['up', 'down'] as const;

export const HASH_MODES = ['keep', 'clear', 'set'] as const;

export const HASH_HISTORIES = ['replace', 'push'] as const;

export const RESTORE_MODES = ['auto', 'off'] as const;

export const DYNAMIC_HEIGHTS = ['fixed', 'follow'] as const;

export const MOTIONS = ['auto', 'reduce', 'full'] as const;

export const ANNOUNCE_LEVELS = ['off', 'polite', 'assertive'] as const;

export const JUMP_KEYS = {
  up: ['End', 'PageDown'],
  down: ['Home', 'PageUp'],
} as const;

export const FOLLOW_DURATION_MS = 400;

export const enabledAttribute = {
  fromAttribute: (value: string | null): boolean => value !== null && value !== 'false',
  toAttribute: (value: boolean): string | null => value ? '' : null,
};
