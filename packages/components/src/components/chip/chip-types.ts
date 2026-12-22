import {
  CHIP_VARIANTS,
  CHIP_SIZES,
  CHIP_SHAPES,
  CHIP_THEMES,
  CHIP_DENSITIES,
  CHIP_STATES,
  STATUSES,
  ANNOUNCE_LEVELS,
  TEXT_ALTERNATIVES,
  MOTIONS,
  CHIP_BIDI,
} from './chip-constants.js';

/** One key the chip answers, with the pointer action it replaces. */
export interface WarChipKeyBinding {
  /** `KeyboardEvent.key` values; `' '` is the space bar. */
  readonly keys: readonly string[];
  readonly action: 'activate' | 'remove' | 'dismiss' | 'focus';
  /** Verb phrase used in help text, for example `removes the chip`. */
  readonly description: string;
  /** The pointer-only action this key makes unnecessary. */
  readonly pointerAction: string;
}

export type WarChipAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];

export type WarChipTextAlternative = (typeof TEXT_ALTERNATIVES)[number];

export type WarChipMotion = (typeof MOTIONS)[number];

export type WarChipBidi = (typeof CHIP_BIDI)[number];

/** Detail of the `war-localechange` event. */
export interface WarChipLocaleChange {
  locale: string;
  direction: 'ltr' | 'rtl';
}

export type WarChipVariant = (typeof CHIP_VARIANTS)[number];

export type WarChipSize = (typeof CHIP_SIZES)[number];

export type WarChipShape = (typeof CHIP_SHAPES)[number];

export type WarChipStatus = keyof typeof STATUSES;

export type WarChipTheme = (typeof CHIP_THEMES)[number];

export type WarChipDensity = (typeof CHIP_DENSITIES)[number];

export type WarChipState = (typeof CHIP_STATES)[number];
