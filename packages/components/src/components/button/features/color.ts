/**
 * Custom colours: the derived palette of a custom or registered intent and the
 * contrast check of gradients.
 * Roadmap IDs: none in source (customColor, labelColor, contrastMode,
 * gradientFrom, gradientTo, gradientAngle, registered intents).
 */
import {
  getRegisteredIntent,
  parseButtonColor,
  type ButtonContrastMode,
  type WarButtonContrastWarning,
} from '../button-colors-base.js';
import { deriveIntentPalette, evaluateGradientContrast } from './contrast.js';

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
export function derive(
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
      ? deriveIntentPalette(activeCustomColor, {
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
      const gradCheck = evaluateGradientContrast(evalFrom, evalTo, {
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
      const gradCheck = evaluateGradientContrast(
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
