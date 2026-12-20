import { type WarMonthYearPickerValue, type WarMonthYearPickerMode, type WarMonthYearPickerFiscalConfig, SHORT_MONTH_NAMES, FULL_MONTH_NAMES, type WarMonthYearPickerParseContext, type WarMonthYearPickerFiscalGranularity } from './month-year-picker-model-fiscal.js';
import { createMonthValue, createYearValue, createMonthYearValue, createQuarterValue, createHalfYearValue, createFiscalValue } from './month-year-picker-model-values.js';

/** The result of one typed input parsing attempt. */
export type TypedParseResult = { value: WarMonthYearPickerValue | null; detectedMode?: WarMonthYearPickerMode };

/** Parses fiscal text such as `FY2026 P1`, or returns undefined when the text is not fiscal. */
export function tryParseFiscalText(text: string, context: WarMonthYearPickerParseContext, autoSwitch: boolean, fiscalConfig: WarMonthYearPickerFiscalConfig): TypedParseResult | undefined {
  const fyMatch = /^FY\s*(\d{2}|\d{4})\s*[-/\s]?\s*(P|Q|H)\s*(\d{1,2})$/i.exec(text);
  if (fyMatch && fyMatch[1] && fyMatch[2] && fyMatch[3]) {
    const fy = parseYearToken(fyMatch[1], context.twoDigitYearPivot);
    const kind = fyMatch[2].toUpperCase();
    const num = Number(fyMatch[3]);
    if (fy !== null) {
      const gran: WarMonthYearPickerFiscalGranularity =
        kind === 'Q' ? 'quarter' : kind === 'H' ? 'half' : 'month';
      const val = createFiscalValue(
        fy,
        num,
        { ...fiscalConfig, fiscalGranularity: gran },
        context.rangeEndInclusive,
      );
      if (val && (context.mode === 'fiscal' || autoSwitch)) {
        return { value: val, detectedMode: 'fiscal' };
      }
    }
    return { value: null };
  }
  return undefined;
}

/** Parses quarter text such as `Q3 2025`, or returns undefined when the text is not a quarter. */
export function tryParseQuarterText(text: string, context: WarMonthYearPickerParseContext, autoSwitch: boolean): TypedParseResult | undefined {
  const qFirst = /^Q([1-4])\s*[-/\s]?\s*(\d{2}|\d{4})$/i.exec(text);
  const qSecond = /^(\d{2}|\d{4})\s*[-/\s]?\s*Q([1-4])$/i.exec(text);
  if (qFirst || qSecond) {
    const qStr = qFirst ? qFirst[1] : qSecond?.[2];
    const yStr = qFirst ? qFirst[2] : qSecond?.[1];
    const q = Number(qStr);
    const y = yStr ? parseYearToken(yStr, context.twoDigitYearPivot) : null;
    if (y !== null) {
      const val = createQuarterValue(y, q, context.rangeEndInclusive);
      if (val && (context.mode === 'quarter' || autoSwitch)) {
        return { value: val, detectedMode: 'quarter' };
      }
    }
    return { value: null };
  }
  return undefined;
}

/** Parses half-year text such as `H1 2025`, or returns undefined when the text is not a half year. */
export function tryParseHalfYearText(text: string, context: WarMonthYearPickerParseContext, autoSwitch: boolean): TypedParseResult | undefined {
  const hFirst = /^H([1-2])\s*[-/\s]?\s*(\d{2}|\d{4})$/i.exec(text);
  const hSecond = /^(\d{2}|\d{4})\s*[-/\s]?\s*H([1-2])$/i.exec(text);
  if (hFirst || hSecond) {
    const hStr = hFirst ? hFirst[1] : hSecond?.[2];
    const yStr = hFirst ? hFirst[2] : hSecond?.[1];
    const h = Number(hStr);
    const y = yStr ? parseYearToken(yStr, context.twoDigitYearPivot) : null;
    if (y !== null) {
      const val = createHalfYearValue(y, h, context.rangeEndInclusive);
      if (val && (context.mode === 'half-year' || autoSwitch)) {
        return { value: val, detectedMode: 'half-year' };
      }
    }
    return { value: null };
  }
  return undefined;
}

/** Parses month-year text with a month name such as `Mar 2025`, or returns undefined. */
export function tryParseNamedMonthYearText(text: string, context: WarMonthYearPickerParseContext, autoSwitch: boolean): TypedParseResult | undefined {
  const myNameFirst = /^([a-z]+)\s*[-/\s,]\s*(\d{2}|\d{4})$/i.exec(text);
  if (myNameFirst && myNameFirst[1] && myNameFirst[2]) {
    const m = parseMonthToken(myNameFirst[1]);
    const y = parseYearToken(myNameFirst[2], context.twoDigitYearPivot);
    if (m !== null && y !== null) {
      const val = createMonthYearValue(y, m, context.rangeEndInclusive);
      if (val && (context.mode === 'month-year' || autoSwitch)) {
        return { value: val, detectedMode: 'month-year' };
      }
    }
    return { value: null };
  }
  return undefined;
}

/** Parses numeric month-year text such as `03/2025` or `2025-3`, or returns undefined. */
export function tryParseNumericMonthYearText(text: string, context: WarMonthYearPickerParseContext, autoSwitch: boolean): TypedParseResult | undefined {
  const myNumSlash = /^(\d{1,2})\s*[-/]\s*(\d{2}|\d{4})$/.exec(text);
  if (myNumSlash && myNumSlash[1] && myNumSlash[2]) {
    const m = Number(myNumSlash[1]);
    const y = parseYearToken(myNumSlash[2], context.twoDigitYearPivot);
    if (m >= 1 && m <= 12 && y !== null) {
      const val = createMonthYearValue(y, m, context.rangeEndInclusive);
      if (val && (context.mode === 'month-year' || autoSwitch)) {
        return { value: val, detectedMode: 'month-year' };
      }
    }
    return { value: null };
  }

  const myIsoLoose = /^(\d{4})\s*[-/]\s*(\d{1,2})$/.exec(text);
  if (myIsoLoose) {
    const y = Number(myIsoLoose[1]);
    const m = Number(myIsoLoose[2]);
    if (m >= 1 && m <= 12) {
      const val = createMonthYearValue(y, m, context.rangeEndInclusive);
      if (val && (context.mode === 'month-year' || autoSwitch)) {
        return { value: val, detectedMode: 'month-year' };
      }
    }
    return { value: null };
  }
  return undefined;
}

/** Parses year-only text such as `2025`, or returns undefined when the text is not a year. */
export function tryParseYearOnlyText(text: string, context: WarMonthYearPickerParseContext, autoSwitch: boolean): TypedParseResult | undefined {
  if (/^\d{4}$/.test(text) || (context.mode === 'year' && /^\d{2}$/.test(text))) {
    const y = parseYearToken(text, context.twoDigitYearPivot);
    if (y !== null) {
      const val = createYearValue(y, context.rangeEndInclusive);
      if (val && (context.mode === 'year' || autoSwitch)) {
        return { value: val, detectedMode: 'year' };
      }
    }
    return { value: null };
  }
  return undefined;
}

/** Expands a two digit year using the pivot: up to the pivot is 20xx, above it 19xx. */
export function resolveTwoDigitYear(twoDigit: number, pivot: number): number {
  return twoDigit <= pivot ? 2000 + twoDigit : 1900 + twoDigit;
}


/** Parses a month name, short name or number into a month from 1 to 12. */
export function parseMonthToken(token: string): number | null {
  const lower = token.toLowerCase();
  for (let i = 0; i < 12; i++) {
    if (
      SHORT_MONTH_NAMES[i]?.toLowerCase() === lower ||
      FULL_MONTH_NAMES[i]?.toLowerCase() === lower
    ) {
      return i + 1;
    }
  }
  const num = Number(lower);
  if (/^\d{1,2}$/.test(lower) && num >= 1 && num <= 12) return num;
  return null;
}


/** Parses a two or four digit year token into a full year. */
function parseYearToken(token: string, pivot: number): number | null {
  if (/^\d{4}$/.test(token)) return Number(token);
  if (/^\d{2}$/.test(token)) return resolveTwoDigitYear(Number(token), pivot);
  return null;
}
