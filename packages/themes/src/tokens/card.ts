import type { CardToken } from './card-types.js';
import { CARD_SIZING_MODE_TOKENS } from './card-tokens-sizing-modes.js';
import { CARD_SURFACE_TOKENS } from './card-tokens-surface.js';
import { CARD_TYPE_MOTION_TOKENS } from './card-tokens-type-motion.js';

export type { CardToken } from './card-types.js';

/** The stable `--war-card-*` token contract of `war-card`, with documented fallbacks. */
export const cardTokens: readonly CardToken[] = [
  ...CARD_SURFACE_TOKENS,
  ...CARD_TYPE_MOTION_TOKENS,
  ...CARD_SIZING_MODE_TOKENS,
];
