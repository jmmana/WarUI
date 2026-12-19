/** Derives a contrast-safe button palette from one base colour. */
import { themes } from '@warlockcode/warui-themes';
import { computeCompositeColor } from '../../functions/theme/compute-composite-color.js';
import { computeOklchFromRgb } from '../../functions/theme/compute-oklch-from-rgb.js';
import { computeRgbFromOklch } from '../../functions/theme/compute-rgb-from-oklch.js';
import { computeWcagContrast } from '../../functions/theme/compute-wcag-contrast.js';
import { resolveContrastLabel } from '../../functions/theme/resolve-contrast-label.js';
import { resolveNonTextBorder } from '../../functions/theme/resolve-non-text-border.js';
import { computeClampedUnit, parseButtonColor, formatRgbHex, type ButtonContrastMode, type WarButtonContrastWarning, type WarButtonIntentPalette } from './button-colors-base.js';

export const WHITE_RGB: readonly [number, number, number] = [255, 255, 255];
export const BLACK_RGB: readonly [number, number, number] = [0, 0, 0];
export const DARK_INK_RGB: readonly [number, number, number] = [17, 24, 39];
export const MIN_TEXT_CONTRAST = 4.5;
/** The surface colour of the active theme as [r, g, b], with a light or dark fallback. */
export function getThemeSurfaceRgb(
  dark: boolean,
  inverse: boolean,
): [number, number, number] {
  const palette = dark || inverse ? themes.dark : themes.light;
  const parsed = parseButtonColor(palette.surface);
  return parsed
    ? [parsed.r, parsed.g, parsed.b]
    : dark || inverse
      ? [17, 24, 39]
      : [255, 255, 255];
}

export interface DerivePaletteOptions {
  readonly dark?: boolean;
  readonly inverse?: boolean;
  readonly surfaceColor?: string;
  readonly labelColor?: string;
  readonly contrastMode?: ButtonContrastMode;
  readonly variant?: string;
  readonly intent?: string;
}

type Rgb = [number, number, number];

/** The soft (tonal) background and its readable foreground for a hue and chroma. */
function computeSoftRgb(C: number, H: number, isDark: boolean): { softBgRgb: Rgb; softFgRgb: Rgb } {
  const softBgL = isDark ? 0.24 : 0.94;
  const softBgC = Math.min(C, 0.06);
  const softBgRgb = computeRgbFromOklch(softBgL, softBgC, H);
  const softFgCandidate = computeRgbFromOklch(
    isDark ? 0.9 : 0.28,
    Math.min(C, 0.12),
    H,
  );
  const softFgRgb =
    computeWcagContrast(softFgCandidate, softBgRgb) >= MIN_TEXT_CONTRAST
      ? softFgCandidate
      : resolveContrastLabel(softBgRgb).rgb;
  return { softBgRgb, softFgRgb };
}

/** Picks the label colour on the solid background and builds a warning when contrast is low. */
function resolveLabelContrast(
  solidRgb: Rgb,
  options: DerivePaletteOptions,
): { chosenRgb: Rgb; ratio: number; warning: WarButtonContrastWarning | undefined } {
  const mode = options.contrastMode ?? 'auto';
  const bestLabel = resolveContrastLabel(solidRgb);
  const parsedManual = options.labelColor
    ? parseButtonColor(options.labelColor)
    : undefined;
  const manualRgb = parsedManual
    ? computeCompositeColor(parsedManual, solidRgb)
    : undefined;

  let chosenRgb = manualRgb ?? bestLabel.rgb;
  let ratio = computeWcagContrast(chosenRgb, solidRgb);
  let warning: WarButtonContrastWarning | undefined;

  if (ratio < MIN_TEXT_CONTRAST) {
    const offendingFg = formatRgbHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]);
    const bgHex = formatRgbHex(solidRgb[0], solidRgb[1], solidRgb[2]);
    if (mode === 'enforce') {
      chosenRgb = bestLabel.rgb;
      ratio = bestLabel.ratio;
    }
    warning = {
      ratio: Number(ratio.toFixed(2)),
      required: MIN_TEXT_CONTRAST,
      foreground: offendingFg,
      background: bgHex,
      tokens: ['--war-button-foreground', '--war-button-background'],
      variant: options.variant ?? 'solid',
      intent: options.intent ?? 'custom',
    };
  }
  return { chosenRgb, ratio, warning };
}

/**
 * Deterministically derives a complete button palette from a single base color
 * in the perceptual OKLCH color space, guaranteeing contrast-safe tokens.
 */
export function computeIntentPalette(
  baseColor: string,
  options: DerivePaletteOptions = {},
): WarButtonIntentPalette | undefined {
  const parsedBase = parseButtonColor(baseColor);
  if (!parsedBase) return undefined;

  const dark = Boolean(options.dark);
  const inverse = Boolean(options.inverse);
  const parsedSurface = options.surfaceColor
    ? parseButtonColor(options.surfaceColor)
    : undefined;
  const surfaceRgb: [number, number, number] = parsedSurface
    ? [parsedSurface.r, parsedSurface.g, parsedSurface.b]
    : getThemeSurfaceRgb(dark, inverse);

  const solidRgb = computeCompositeColor(parsedBase, surfaceRgb);
  const [L, C, H] = computeOklchFromRgb(solidRgb);

  const hoverL = L > 0.35 ? computeClampedUnit(L - 0.06) : computeClampedUnit(L + 0.08);
  const activeL = L > 0.35 ? computeClampedUnit(L - 0.12) : computeClampedUnit(L + 0.14);
  const hoverRgb = computeRgbFromOklch(hoverL, C, H);
  const activeRgb = computeRgbFromOklch(activeL, C, H);

  const { softBgRgb, softFgRgb } = computeSoftRgb(C, H, dark || inverse);

  const borderRgb = resolveNonTextBorder(L, C, H, surfaceRgb);

  const gradFromRgb = computeRgbFromOklch(computeClampedUnit(L + 0.05), C, H);
  const gradToRgb = computeRgbFromOklch(computeClampedUnit(L - 0.07), C, H);

  const { chosenRgb, ratio, warning } = resolveLabelContrast(solidRgb, options);

  return {
    base: formatRgbHex(solidRgb[0], solidRgb[1], solidRgb[2]),
    onBase: formatRgbHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]),
    hover: formatRgbHex(hoverRgb[0], hoverRgb[1], hoverRgb[2]),
    active: formatRgbHex(activeRgb[0], activeRgb[1], activeRgb[2]),
    softBg: formatRgbHex(softBgRgb[0], softBgRgb[1], softBgRgb[2]),
    softFg: formatRgbHex(softFgRgb[0], softFgRgb[1], softFgRgb[2]),
    border: formatRgbHex(borderRgb[0], borderRgb[1], borderRgb[2]),
    gradientFrom: formatRgbHex(gradFromRgb[0], gradFromRgb[1], gradFromRgb[2]),
    gradientTo: formatRgbHex(gradToRgb[0], gradToRgb[1], gradToRgb[2]),
    contrastRatio: Number(ratio.toFixed(2)),
    ...(warning ? { contrastWarning: warning } : {}),
  };
}

/** Public name of `computeIntentPalette`. */
export const deriveIntentPalette = computeIntentPalette;
