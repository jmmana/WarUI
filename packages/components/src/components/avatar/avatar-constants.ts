import type {
  WarAvatarInitialsCase,
  WarAvatarPresence,
  WarAvatarRoleMark,
} from './avatar-types.js';

export const PLACEHOLDERS = ['skeleton', 'blur', 'none', 'silhouette'] as const;

export const MAX_PLACEHOLDER_DELAY = 10_000;

export const DEFAULT_ANONYMOUS_LABEL = 'Anonymous user';

export const AVATAR_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export const AVATAR_SHAPES = ['circle', 'rounded', 'square'] as const;

export const AVATAR_RINGS = ['solid', 'gradient'] as const;

export const AVATAR_CORNERS = [
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;

export const AVATAR_CASES = ['upper', 'lower', 'none'] as const;

export const AVATAR_FITS = ['cover', 'contain'] as const;

export const AVATAR_PADDINGS = ['none', 'xs', 'sm', 'md', 'lg'] as const;

export const MIN_CUSTOM_SIZE = 16;

export const MAX_CUSTOM_SIZE = 256;

export const MAX_ELEVATION = 2;

export const DEFAULT_BADGE_MAX = 99;

export const MAX_BADGE_MAX = 999;

export const MAX_BADGE_TEXT = 3;

export const MAX_TOOLTIP_DELAY = 5000;

/** Presence vocabulary: the tone and the non-colour glyph of each status. */
export const PRESENCE = {
  online: { tone: 'success', glyph: '●' },
  away: { tone: 'warning', glyph: '◐' },
  busy: { tone: 'danger', glyph: '⊘' },
  offline: { tone: 'neutral', glyph: '○' },
} as const;

export const PRESENCE_NAMES = Object.keys(PRESENCE) as WarAvatarPresence[];

/** Role marks: the tone, glyph and spoken name of each mark. */
export const ROLE_MARKS = {
  verified: { tone: 'primary', glyph: '✓' },
  staff: { tone: 'neutral', glyph: '★' },
  crown: { tone: 'warning', glyph: '♛' },
} as const;

export const ROLE_MARK_NAMES = Object.keys(ROLE_MARKS) as WarAvatarRoleMark[];

export const DEFAULT_TOOLTIP_DELAY = 400;

export const STATUSES = {
  online: { text: 'Online', glyph: '●' },
  away: { text: 'Away', glyph: '◐' },
  busy: { text: 'Busy', glyph: '■' },
  offline: { text: 'Offline', glyph: '○' },
} as const satisfies Record<string, { text: string; glyph: string }>;

export const STATUS_NAMES = Object.keys(STATUSES) as WarAvatarStatus[];

export const TEXT_ALTERNATIVES = ['sr-only', 'visible', 'hidden'] as const;

export const ANNOUNCE_LEVELS = ['off', 'brief', 'verbose'] as const;

export const MOTIONS = ['auto', 'reduce', 'full'] as const;

/** Changes within this window are announced as one message. */
export const GROUP_MS = 150;

export type WarAvatarState = 'idle' | 'loading' | 'loaded' | 'error';

export type WarAvatarPlaceholder = (typeof PLACEHOLDERS)[number];

export type WarAvatarFallbackKind = 'initials' | 'icon';

export type WarAvatarErrorReason =
  'load' | 'cached' | 'invalid-src' | 'resolver' | 'sprite';

export type WarAvatarSize = (typeof AVATAR_SIZES)[number];

export type WarAvatarShape = (typeof AVATAR_SHAPES)[number];

export type WarAvatarStatus = keyof typeof STATUSES;

export type WarAvatarTextAlternative = (typeof TEXT_ALTERNATIVES)[number];

export type WarAvatarAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];

export type WarAvatarMotion = (typeof MOTIONS)[number];

/** One documented key of the avatar. */
export interface WarAvatarKeyBinding {
  key: string;
  action: 'activate' | 'dismiss';
  description: string;
}

export const defaultOn = {
  fromAttribute: (value: string | null): boolean => value !== 'false',
};

/** Applies the casing to initials; `none` keeps the text as written. */
export function applyCase(text: string, casing: WarAvatarInitialsCase): string {
  if (casing === 'upper') return text.toLocaleUpperCase();
  if (casing === 'lower') return text.toLocaleLowerCase();
  return text;
}

/**
 * Formats a badge value: counts above `max` are capped (`99+`), zero and empty
 * values are hidden (empty string), other text is shortened.
 */
export function formatBadge(value: unknown, max = DEFAULT_BADGE_MAX): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  const text = String(value).trim();
  if (text === '') return '';
  if (/^-?\d+(?:\.\d+)?$/.test(text)) {
    const count = Math.floor(Number(text));
    if (!Number.isFinite(count) || count <= 0) return '';
    return count > max ? `${max}+` : String(count);
  }
  return Array.from(text).slice(0, MAX_BADGE_TEXT).join('');
}
