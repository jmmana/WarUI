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
import { computeIntentPalette, deriveIntentPalette, MIN_TEXT_CONTRAST, type DerivePaletteOptions } from '../button-intent-palette.js';
import { computeGradientContrast, evaluateGradientContrast, type GradientContrastEvaluation } from '../button-gradient-contrast.js';
import { computeClampedUnit, getRegisteredIntent, parseButtonColor, formatRgbHex, type ButtonContrastMode, type WarButtonContrastWarning, type WarButtonIntentPalette } from '../button-colors-base.js';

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
export { deriveIntentPalette, evaluateGradientContrast, type DerivePaletteOptions, type GradientContrastEvaluation };
