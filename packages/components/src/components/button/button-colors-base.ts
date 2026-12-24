
import { setRegisteredIntent } from '../../functions/theme/set-registered-intent.js';
export { computeClampedByte } from '../../functions/theme/compute-clamped-byte.js';
export { computeClampedUnit } from '../../functions/theme/compute-clamped-unit.js';
export { formatRgbHex } from '../../functions/theme/format-rgb-hex.js';
export { parseButtonColor } from '../../functions/theme/parse-button-color.js';
export { setRegisteredIntent } from '../../functions/theme/set-registered-intent.js';
/** Public name of `setRegisteredIntent`. */
export const registerIntent = setRegisteredIntent;

export { getRegisteredIntent } from '../../functions/theme/get-registered-intent.js';
export { closeRegisteredIntents } from '../../functions/theme/close-registered-intents.js';
export { getClosestOption } from '../../functions/theme/get-closest-option.js';
export type ButtonContrastMode = 'auto' | 'enforce' | 'off';

export interface RgbaColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

export interface WarButtonContrastWarning {
  readonly ratio: number;
  readonly required: number;
  readonly foreground: string;
  readonly background: string;
  readonly tokens: readonly string[];
  readonly variant: string;
  readonly intent: string;
}

export interface WarButtonIntentPalette {
  readonly base: string;
  readonly onBase: string;
  readonly hover: string;
  readonly active: string;
  readonly softBg: string;
  readonly softFg: string;
  readonly border: string;
  readonly gradientFrom: string;
  readonly gradientTo: string;
  readonly contrastRatio: number;
  readonly contrastWarning?: WarButtonContrastWarning;
}

export const BUILTIN_BUTTON_INTENTS = [
  'primary',
  'secondary',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
] as const;

export type BuiltinButtonIntent = (typeof BUILTIN_BUTTON_INTENTS)[number];

export const registeredIntents = new Map<string, string>();
export const intentRegistryChanges = new EventTarget();

// Names published in 2.0.0.
export { computeClampedByte as clampByte } from '../../functions/theme/compute-clamped-byte.js';
export { computeClampedUnit as clampUnit } from '../../functions/theme/compute-clamped-unit.js';
export { formatRgbHex as rgbToHex } from '../../functions/theme/format-rgb-hex.js';
export { closeRegisteredIntents as clearRegisteredIntents } from '../../functions/theme/close-registered-intents.js';
export { getClosestOption as closestOption } from '../../functions/theme/get-closest-option.js';
