import {
  type WarShape,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';
import type { WarChipStatus } from './chip-types.js';

export const CHIP_VARIANTS = [
  'default',
  'filter',
  'choice',
  'input',
  'suggestion',
] as const;

export const CHIP_SIZES = [
  'sm',
  'md',
  'lg',
] as const satisfies readonly WarSize[];

export const CHIP_SHAPES = [
  'rounded',
  'pill',
] as const satisfies readonly WarShape[];

export const CHIP_THEMES = ['light', 'dark', 'auto', 'high-contrast'] as const;

export const CHIP_DENSITIES = ['compact', 'normal', 'comfortable'] as const;

/** Stable set of styling states, reflected in `data-state` and `:state()`. */
export const CHIP_STATES = [
  'selected',
  'disabled',
  'readonly',
  'invalid',
  'empty',
] as const;

export const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'] as const;

export const IMAGE_PROTOCOLS = ['http:', 'https:'] as const;

export const DEFAULT_REMOVE_KEYS = ['Backspace', 'Delete'] as const;

export const REMOVE_ANIMATION_MS = 160;

/** Status vocabulary: the semantic tone and the non-colour glyph of each status. */
export const STATUSES = {
  active: { tone: 'success', glyph: '●' },
  success: { tone: 'success', glyph: '✓' },
  pending: { tone: 'warning', glyph: '○' },
  warning: { tone: 'warning', glyph: '!' },
  failed: { tone: 'danger', glyph: '✕' },
  error: { tone: 'danger', glyph: '✕' },
  info: { tone: 'info', glyph: 'i' },
  inactive: { tone: 'neutral', glyph: '–' },
} as const satisfies Record<string, { tone: WarTone; glyph: string }>;

export const STATUS_NAMES = Object.keys(STATUSES) as WarChipStatus[];

export const ANNOUNCE_LEVELS = ['off', 'brief', 'verbose'] as const;

export const TEXT_ALTERNATIVES = ['hidden', 'visible', 'assistive'] as const;

export const MOTIONS = ['auto', 'reduce', 'full'] as const;

/** Milliseconds during which announcements are grouped into one message. */
export const ANNOUNCE_GROUP_MS = 150;

/** Most changes listed by `describeChanges()` before the rest is summarised. */
export const MAX_LISTED_CHANGES = 3;

export const VARIANT_NAMES: Record<string, string> = {
  default: 'Chip',
  filter: 'Filter chip',
  choice: 'Choice chip',
  input: 'Input chip',
  suggestion: 'Suggestion chip',
};

/** Converter for boolean options that default to true and are turned off with `="false"`. */
export const defaultTrue = {
  fromAttribute: (value: string | null): boolean => value !== 'false',
};

export const CHIP_BIDI = ['isolate', 'plaintext', 'none'] as const;
