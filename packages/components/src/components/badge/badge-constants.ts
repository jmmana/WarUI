import { type WarTone } from '../../base/variants.js';
import { type WarBadgeStatus } from './badge-types.js';

export const BADGE_SIZES = ['sm', 'md', 'lg'] as const;

export const NUMERIC_TEXT = /^\+?\p{Nd}[\p{Nd}.,\s٫٬]*[+%kKmM]?$/u;

export const BADGE_SHAPES = ['circle', 'rounded', 'pill'] as const;

export const BADGE_RIBBONS = [
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;

export const BADGE_RIBBON_STYLES = ['ribbon', 'corner'] as const;

export const BADGE_OVERLAPS = ['rectangular', 'circular'] as const;

export const BADGE_HOSTS = ['interactive', 'static'] as const;

export const MAX_OFFSET_PX = 1000;

export const MAX_OFFSET_PERCENT = 200;

export const MAX_Z_INDEX = 1000;

export const MIN_CUSTOM_SIZE = 8;

export const MAX_CUSTOM_SIZE = 96;

export const MAX_ELEVATION = 2;

export const MAX_PULSE_COUNT = 10;

export const DEFAULT_PULSE_COUNT = 3;

export const MIN_CONTRAST = 4.5;

export const BADGE_CLEAR_ON = ['none', 'click', 'focus', 'visible'] as const;

export const DEFAULT_MAX = 99;

export const MAX_COUNT = 1_000_000_000;

export const DEFAULT_TOOLTIP_DELAY = 300;

export const MAX_TOOLTIP_DELAY = 5000;

export const MAX_TOOLTIP_LENGTH = 500;

export const MAX_COLUMN = 40;

export const ANNOUNCE_DELAY = 500;

export const STORAGE_PREFIX = 'war-badge:';

export const MAX_KEY_LENGTH = 200;

export const UNSAFE_HREF = /^(?:javascript|data|vbscript):/i;

export const MOTIONS = ['auto', 'reduce', 'full'] as const;

export const TEXT_ALTERNATIVES = ['sr', 'visible', 'hidden'] as const;

export const ANNOUNCE_LEVELS = ['off', 'concise', 'verbose'] as const;

/** Quiet time that groups a burst of changes into one announcement. */
export const ANNOUNCE_DELAY_MS = 150;

export const MAX_LISTED_CHANGES = 3;

/**
 * Every key the badge responds to (only when it has a `tooltip`, which makes it
 * focusable). Keys use `event.key`, so they work on every keyboard layout.
 * Enter and Space are the standard activation keys; Escape is the standard way
 * to dismiss content. Tab and arrow keys are never taken from the browser.
 */
export const BADGE_KEYMAP = [
  {
    key: 'Enter',
    action: 'toggle-details',
    description: 'Show or hide the details',
  },
  {
    key: ' ',
    action: 'toggle-details',
    description: 'Show or hide the details',
  },
  {
    key: 'Escape',
    action: 'dismiss-details',
    description: 'Dismiss the details',
  },
] as const;

export const EVENT_LOG_SIZE = 50;

export const NUMERIC = /^-?\p{Nd}+$/u;

export const FORMATS = ['cap', 'compact', 'locale'] as const;

export const DEFAULT_MAX_CHARS = 12;

export const MAX_CHARS_LIMIT = 64;

export const POP_MS = 250;

export const ELLIPSIS = '…';

export const COMPACT_UNITS = ['', 'k', 'M', 'B', 'T'] as const;

/** Built-in icon glyphs for the `icon` attribute; any other text is rendered as given. */
export const WAR_BADGE_ICONS = {
  check: '✓',
  warning: '!',
  error: '✕',
  info: 'i',
  star: '★',
} as const;

/** Status vocabulary: the tone and the non-colour glyph of each status. */
export const STATUSES = {
  online: { tone: 'success', glyph: '●' },
  busy: { tone: 'danger', glyph: '⊘' },
  away: { tone: 'warning', glyph: '◐' },
  error: { tone: 'danger', glyph: '✕' },
  offline: { tone: 'neutral', glyph: '○' },
} as const satisfies Record<string, { tone: WarTone; glyph: string }>;

export const STATUS_NAMES = Object.keys(STATUSES) as WarBadgeStatus[];

export const UNSAFE_CSS = /[;{}<>\\]|url\(|var\(|expression|@import|\/\*/i;
