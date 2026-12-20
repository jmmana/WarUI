import { CARD_VISUAL_TOKENS } from './card-tokens-visual.js';
import { CARD_BEHAVIOR_TOKENS } from './card-tokens-behavior.js';
/** One documented `--war-card-*` token. */
export interface CardToken {
  name: string;
  category:
    | 'color'
    | 'border'
    | 'radius'
    | 'spacing'
    | 'typography'
    | 'elevation'
    | 'motion'
    | 'sizing'
    | 'high-contrast'
    | 'print';
  /** `paint` tokens never force layout; `layout` tokens change box sizes. */
  affects: 'paint' | 'layout';
  /** CSS property the token controls. */
  property: string;
  /** Documented fallback, built from base tokens. */
  default: string;
  description: string;
}

/** The stable token contract of `war-card`; every visual detail reads one of these. */
export const CARD_TOKENS: readonly CardToken[] = [...CARD_VISUAL_TOKENS, ...CARD_BEHAVIOR_TOKENS];
