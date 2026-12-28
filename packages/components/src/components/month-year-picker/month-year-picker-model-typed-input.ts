import {
  type WarMonthYearPickerValue,
  type WarMonthYearPickerMode,
  type WarMonthYearPickerFiscalConfig,
  type WarMonthYearPickerParseContext,
} from './month-year-picker-model-fiscal.js';
import {
  createMonthValue,
  parseValue,
} from './month-year-picker-model-values.js';
import {
  parseMonthToken,
  resolveTwoDigitYear,
  tryParseFiscalText,
  tryParseQuarterText,
  tryParseHalfYearText,
  tryParseNamedMonthYearText,
  tryParseNumericMonthYearText,
  tryParseYearOnlyText,
} from './month-year-picker-model-typed-text.js';
export { resolveTwoDigitYear };
// Kept apart so that reading typed text is only in the bundles that read it.
export { stepPickerValue } from './month-year-picker-model-step.js';

/** Reads a typed period in the mode of the picker, or in any mode with `autoSwitch`. */
export function parseTypedInput(
  raw: string,
  context: WarMonthYearPickerParseContext,
  autoSwitch: boolean,
): { value: WarMonthYearPickerValue | null; detectedMode?: WarMonthYearPickerMode } {
  const text = raw.trim().replace(/\s+/g, ' ');
  if (!text) return { value: null };

  const fiscalConfig: WarMonthYearPickerFiscalConfig = {
    fiscalYearStartMonth: context.fiscalYearStartMonth,
    fiscalGranularity: context.fiscalGranularity,
    fiscalYearNaming: context.fiscalYearNaming,
  };

  // Try canonical key first
  const byKey = parseValue(text, fiscalConfig, context.rangeEndInclusive);
  if (byKey) {
    if (byKey.mode === context.mode || autoSwitch) {
      return { value: byKey, detectedMode: byKey.mode };
    }
    return { value: null };
  }

  const parsedFiscal = tryParseFiscalText(text, context, autoSwitch, fiscalConfig);
  if (parsedFiscal) return parsedFiscal;
  const parsedQuarter = tryParseQuarterText(text, context, autoSwitch);
  if (parsedQuarter) return parsedQuarter;
  const parsedHalf = tryParseHalfYearText(text, context, autoSwitch);
  if (parsedHalf) return parsedHalf;
  const parsedNamed = tryParseNamedMonthYearText(text, context, autoSwitch);
  if (parsedNamed) return parsedNamed;
  const parsedNumeric = tryParseNumericMonthYearText(text, context, autoSwitch);
  if (parsedNumeric) return parsedNumeric;
  const parsedYear = tryParseYearOnlyText(text, context, autoSwitch);
  if (parsedYear) return parsedYear;

  // Try month-only: "March", "Mar", "3", "03"
  const monthOnly = parseMonthToken(text);
  if (monthOnly !== null) {
    const val = createMonthValue(monthOnly);
    if (val && (context.mode === 'month' || autoSwitch)) {
      return { value: val, detectedMode: 'month' };
    }
  }

  return { value: null };
}
