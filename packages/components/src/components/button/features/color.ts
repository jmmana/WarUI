/**
 * Custom colours: the derived palette of a custom or registered intent and the
 * contrast check of gradients.
 * Roadmap IDs: none in source (customColor, labelColor, contrastMode,
 * gradientFrom, gradientTo, gradientAngle, registered intents).
 */
import { themes } from '@warlockcode/warui-themes';
import { computeCompositeColor } from '../../../functions/theme/compute-composite-color.js';
import { computeOklchFromRgb } from '../../../functions/theme/compute-oklch-from-rgb.js';
import { computeRgbFromOklch } from '../../../functions/theme/compute-rgb-from-oklch.js';
import { computeWcagContrast } from '../../../functions/theme/compute-wcag-contrast.js';
import { resolveContrastLabel } from '../../../functions/theme/resolve-contrast-label.js';
import { resolveNonTextBorder } from '../../../functions/theme/resolve-non-text-border.js';
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import { devWarn } from '../../../base/dev-warn.js';
import {
  featureModule,
  type WarFeatureController,
} from '../../../base/features.js';
import { clamp } from '../../../base/variants.js';
import { CONTRAST_MODES } from '../button-options.js';
import {
  emitButtonEvent,
  emitDevWarning,
  getButtonBase,
  applyEnumFallback,
  isButtonDevelopment,
  setBaseStyles,
} from '../button-host.js';
import type { WarButton } from '../war-button.js';
import type * as Inverse from './inverse.js';
import type * as Theme from './theme.js';
import {
  computeClampedUnit,
  getRegisteredIntent,
  parseButtonColor,
  formatRgbHex,
  type ButtonContrastMode,
  type RgbaColor,
  type WarButtonContrastWarning,
  type WarButtonIntentPalette,
} from '../button-colors-base.js';

const WHITE_RGB: readonly [number, number, number] = [255, 255, 255];
const BLACK_RGB: readonly [number, number, number] = [0, 0, 0];
const DARK_INK_RGB: readonly [number, number, number] = [17, 24, 39];
const MIN_TEXT_CONTRAST = 4.5;

export const styles = css`
  @layer war.components {
    [part='base'][data-custom-intent] {
      --_btn-color: var(--_custom-base, var(--war-color-neutral));
      --_btn-on: var(--_custom-on, var(--war-color-on-neutral));
      --_btn-soft-bg: var(--_custom-soft-bg, var(--war-color-neutral-container));
      --_btn-soft-fg: var(
        --_custom-soft-fg,
        var(--war-color-on-neutral-container)
      );
      --_btn-custom-border: var(--_custom-border, var(--_btn-color));
    }
  }
`;

export interface ColorContext {
  dark: boolean;
  customColor: string | undefined;
  labelColor: string | undefined;
  contrastMode: ButtonContrastMode | undefined;
  gradientFrom: string | undefined;
  gradientTo: string | undefined;
  gradientAngle: number;
  warn(warning: WarButtonContrastWarning, mode: ButtonContrastMode): void;
}

/** Fills the colour custom properties; reports what the template marks. */
export function getColorMarks(
  ctx: ColorContext,
  intent: string,
  variant: string,
  inverse: boolean,
  customStyles: Record<string, string | undefined>,
): { isCustomIntent: boolean; isGradientFlat: boolean } {
  const registeredColor = getRegisteredIntent(intent);
  const activeCustomColor =
    intent === 'custom' ? ctx.customColor : registeredColor;
  const isCustomIntent = Boolean(
    activeCustomColor && parseButtonColor(activeCustomColor),
  );

  const contrastMode = ctx.contrastMode ?? 'auto';
  const palette =
    isCustomIntent && activeCustomColor
      ? computeIntentPalette(activeCustomColor, {
          dark: ctx.dark,
          inverse,
          labelColor: ctx.labelColor,
          contrastMode,
          variant,
          intent,
        })
      : undefined;

  if (palette) {
    customStyles['--_custom-base'] = palette.base;
    customStyles['--_custom-on'] = palette.onBase;
    customStyles['--_custom-soft-bg'] = palette.softBg;
    customStyles['--_custom-soft-fg'] = palette.softFg;
    customStyles['--_custom-border'] = palette.border;
    customStyles['--_custom-grad-from'] = palette.gradientFrom;
    customStyles['--_custom-grad-to'] = palette.gradientTo;
    if (palette.contrastWarning && variant !== 'gradient') {
      ctx.warn(palette.contrastWarning, contrastMode);
    }
  }

  let isGradientFlat = false;
  if (variant === 'gradient') {
    customStyles['--war-button-gradient-angle'] = `${ctx.gradientAngle}deg`;
    const validFrom = parseButtonColor(ctx.gradientFrom)
      ? ctx.gradientFrom!.trim()
      : undefined;
    const validTo = parseButtonColor(ctx.gradientTo)
      ? ctx.gradientTo!.trim()
      : undefined;
    if (validFrom) customStyles['--war-button-gradient-from'] = validFrom;
    if (validTo) customStyles['--war-button-gradient-to'] = validTo;

    const evalFrom = validFrom ?? palette?.gradientFrom;
    const evalTo = validTo ?? palette?.gradientTo;
    if (evalFrom && evalTo) {
      isGradientFlat = evalFrom.toLowerCase() === evalTo.toLowerCase();
      const gradCheck = computeGradientContrast(evalFrom, evalTo, {
        dark: ctx.dark,
        inverse,
        labelColor: ctx.labelColor,
        contrastMode,
        intent,
      });
      if (gradCheck) {
        customStyles['--_custom-grad-fg'] = gradCheck.labelHex;
        if (gradCheck.warning) {
          ctx.warn(gradCheck.warning, contrastMode);
        }
      }
    } else if (validFrom && !validTo && palette) {
      const gradCheck = computeGradientContrast(
        validFrom,
        palette.gradientTo,
        {
          dark: ctx.dark,
          inverse,
          labelColor: ctx.labelColor,
          contrastMode,
          intent,
        },
      );
      if (gradCheck) {
        customStyles['--_custom-grad-fg'] = gradCheck.labelHex;
        if (gradCheck.warning) {
          ctx.warn(gradCheck.warning, contrastMode);
        }
      }
    }
  }

  return { isCustomIntent, isGradientFlat };
}

const SIGNATURES = new WeakMap<WarButton, string>();

/**
 * Reports a label contrast below 4.5:1 once per change: always unless
 * `contrast-mode="off"`, which reports only in development.
 */
export function emitContrastWarning(
  host: WarButton,
  warning: WarButtonContrastWarning,
  mode: ButtonContrastMode,
): void {
  const signature = `${warning.variant}:${warning.intent}:${warning.foreground}:${warning.background}:${warning.ratio}:${mode}`;
  if (signature === SIGNATURES.get(host)) return;
  SIGNATURES.set(host, signature);
  const development = isButtonDevelopment(host);
  if (mode === 'off' && !development) return;
  devWarn(
    'war-button',
    `contrast ratio ${warning.ratio}:1 is below ${warning.required}:1 for ${warning.tokens.join(', ')}.`,
    mode === 'off' || development,
  );
  host.onContrastWarning?.(warning);
  emitButtonEvent(host, 'button-contrast-warning', warning);
}

/** Repairs the colour props, then derives the colours of every update. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyEnumFallback(host, changed, 'contrastMode', CONTRAST_MODES, 'auto');
      if (changed.has('gradientAngle'))
        host.gradientAngle = clamp(host.gradientAngle, -360, 360, 135);
      for (const [prop, name] of [
        ['gradientFrom', 'gradient-from'],
        ['gradientTo', 'gradient-to'],
      ] as const) {
        const color = host[prop];
        if (changed.has(prop) && color && !parseButtonColor(color))
          emitDevWarning(host, {
            code: `invalid-${name}`,
            prop,
            value: color,
            suggestion: '',
            message: `invalid ${name} color "${color}", falling back to the intent default.`,
          });
      }
    },
    updated() {
      const styles: Record<string, string | undefined> = {};
      const dark =
        featureModule<typeof Theme>(host, 'theme')?.isDarkTheme(host) ??
        Boolean(
          host.ownerDocument.defaultView?.matchMedia?.(
            '(prefers-color-scheme: dark)',
          )?.matches,
        );
      const marks = getColorMarks(
        {
          dark,
          customColor: host.customColor,
          labelColor: host.labelColor,
          contrastMode: host.contrastMode,
          gradientFrom: host.gradientFrom,
          gradientTo: host.gradientTo,
          gradientAngle: host.gradientAngle,
          warn: (warning, mode) => emitContrastWarning(host, warning, mode),
        },
        host.resolvedIntent,
        host.resolvedVariant,
        featureModule<typeof Inverse>(host, 'inverse')?.isInverse(host) ??
          false,
        styles,
      );
      const base = getButtonBase(host);
      setAttributeValue(base, 'data-custom-intent', marks.isCustomIntent);
      setAttributeValue(base, 'data-gradient-flat', marks.isGradientFlat);
      setBaseStyles(host, 'color', styles);
    },
  };
}

/** The surface colour of the active theme as [r, g, b], with a light or dark fallback. */
function getThemeSurfaceRgb(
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

  const softBgL = dark || inverse ? 0.24 : 0.94;
  const softBgC = Math.min(C, 0.06);
  const softBgRgb = computeRgbFromOklch(softBgL, softBgC, H);
  const softFgCandidate = computeRgbFromOklch(
    dark || inverse ? 0.9 : 0.28,
    Math.min(C, 0.12),
    H,
  );
  const softFgRgb =
    computeWcagContrast(softFgCandidate, softBgRgb) >= MIN_TEXT_CONTRAST
      ? softFgCandidate
      : resolveContrastLabel(softBgRgb).rgb;

  const borderRgb = resolveNonTextBorder(L, C, H, surfaceRgb);

  const gradFromRgb = computeRgbFromOklch(computeClampedUnit(L + 0.05), C, H);
  const gradToRgb = computeRgbFromOklch(computeClampedUnit(L - 0.07), C, H);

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
  } else if (manualRgb && mode === 'auto') {
    // Manual override met 4.5:1; keep it.
  }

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

export interface GradientContrastEvaluation {
  readonly fromHex: string;
  readonly toHex: string;
  readonly labelHex: string;
  readonly fromRatio: number;
  readonly toRatio: number;
  readonly worstRatio: number;
  readonly warning?: WarButtonContrastWarning;
}

/** Evaluates contrast across both gradient stops and picks or enforces a safe label color. */
export function computeGradientContrast(
  fromColor: string,
  toColor: string,
  options: {
    dark?: boolean;
    inverse?: boolean;
    labelColor?: string;
    contrastMode?: ButtonContrastMode;
    intent?: string;
  } = {},
): GradientContrastEvaluation | undefined {
  const fromParsed = parseButtonColor(fromColor);
  const toParsed = parseButtonColor(toColor);
  if (!fromParsed || !toParsed) return undefined;

  const surfaceRgb = getThemeSurfaceRgb(
    Boolean(options.dark),
    Boolean(options.inverse),
  );
  const fromRgb = computeCompositeColor(fromParsed, surfaceRgb);
  const toRgb = computeCompositeColor(toParsed, surfaceRgb);

  const whiteWorst = Math.min(
    computeWcagContrast(WHITE_RGB, fromRgb),
    computeWcagContrast(WHITE_RGB, toRgb),
  );
  const darkWorst = Math.min(
    computeWcagContrast(DARK_INK_RGB, fromRgb),
    computeWcagContrast(DARK_INK_RGB, toRgb),
  );
  const blackWorst = Math.min(
    computeWcagContrast(BLACK_RGB, fromRgb),
    computeWcagContrast(BLACK_RGB, toRgb),
  );

  let autoRgb: [number, number, number] = [...WHITE_RGB];
  if (darkWorst > whiteWorst && darkWorst >= MIN_TEXT_CONTRAST) {
    autoRgb = [...DARK_INK_RGB];
  } else if (blackWorst > whiteWorst) {
    autoRgb = [...BLACK_RGB];
  }

  const parsedManual = options.labelColor
    ? parseButtonColor(options.labelColor)
    : undefined;
  const manualRgb = parsedManual
    ? computeCompositeColor(parsedManual, fromRgb)
    : undefined;
  let chosenRgb = manualRgb ?? autoRgb;

  let fromRatio = computeWcagContrast(chosenRgb, fromRgb);
  let toRatio = computeWcagContrast(chosenRgb, toRgb);
  let worstRatio = Math.min(fromRatio, toRatio);
  const mode = options.contrastMode ?? 'auto';
  let warning: WarButtonContrastWarning | undefined;

  if (worstRatio < MIN_TEXT_CONTRAST) {
    const offendingFg = formatRgbHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]);
    const worstBg = fromRatio <= toRatio ? fromRgb : toRgb;
    if (mode === 'enforce') {
      chosenRgb = autoRgb;
      fromRatio = computeWcagContrast(chosenRgb, fromRgb);
      toRatio = computeWcagContrast(chosenRgb, toRgb);
      worstRatio = Math.min(fromRatio, toRatio);
    }
    warning = {
      ratio: Number(worstRatio.toFixed(2)),
      required: MIN_TEXT_CONTRAST,
      foreground: offendingFg,
      background: formatRgbHex(worstBg[0], worstBg[1], worstBg[2]),
      tokens: [
        '--war-button-foreground',
        '--war-button-gradient-from',
        '--war-button-gradient-to',
      ],
      variant: 'gradient',
      intent: options.intent ?? 'primary',
    };
  }

  return {
    fromHex: formatRgbHex(fromRgb[0], fromRgb[1], fromRgb[2]),
    toHex: formatRgbHex(toRgb[0], toRgb[1], toRgb[2]),
    labelHex: formatRgbHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]),
    fromRatio: Number(fromRatio.toFixed(2)),
    toRatio: Number(toRatio.toFixed(2)),
    worstRatio: Number(worstRatio.toFixed(2)),
    ...(warning ? { warning } : {}),
  };
}

/** Public name of `computeIntentPalette`. */
export const deriveIntentPalette = computeIntentPalette;

/** Public name of `computeGradientContrast`. */
export const evaluateGradientContrast = computeGradientContrast;
