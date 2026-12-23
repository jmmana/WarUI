import { formatRelativeTime } from '@warlockcode/warui-core/i18n/formatters';
import { type WarCopyDateOptions, getLocaleWithNumberingSystem, resolveCopyLocale, type WarCopyQuantityOptions, formatCopyNumber } from './copy-i18n-numbers.js';

/**
 * Formats a `Date`, timestamp, or ISO string using `Intl.DateTimeFormat` with
 * optional `calendar`, `timeZone`, and `numberingSystem`. Invalid dates return
 * `undefined`; invalid calendar/timeZone values fall back safely.
 */
export function formatCopyDate(
  value: Date | number | string | undefined,
  options: WarCopyDateOptions,
): string | undefined {
  if (value === undefined || value === '') return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  const locale = getLocaleWithNumberingSystem(
    options.locale,
    options.numberingSystem,
  );
  const base: Intl.DateTimeFormatOptions = {
    dateStyle: 'medium',
    ...options.dateFormat,
  };
  if (options.calendar) base.calendar = options.calendar;
  if (options.timeZone) base.timeZone = options.timeZone;
  try {
    return new Intl.DateTimeFormat(locale, base).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
      }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }
}


/** Formats a relative date/time offset (e.g. `-2`, `'day'`) for the active locale. */
export function formatCopyRelativeDate(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  locale = 'en',
  options: Intl.RelativeTimeFormatOptions = { numeric: 'auto' },
): string {
  if (!Number.isFinite(value)) return '';
  const resolved = resolveCopyLocale(locale) ?? 'en';
  try {
    return formatRelativeTime(value, unit, resolved, options);
  } catch {
    return formatRelativeTime(value, unit, 'en', { numeric: 'auto' });
  }
}


const SUNDAY_FIRST_REGIONS = new Set([
  'US',
  'CA',
  'JP',
  'BR',
  'MX',
  'IL',
  'PH',
  'TW',
  'KR',
  'HK',
  'MO',
]);

const SATURDAY_FIRST_REGIONS = new Set([
  'SA',
  'AE',
  'BH',
  'DJ',
  'DZ',
  'EG',
  'IQ',
  'JO',
  'KW',
  'LY',
  'OM',
  'QA',
  'SD',
  'SY',
  'YE',
  'AF',
  'IR',
]);


/** Returns ISO weekday (`1` = Monday .. `7` = Sunday) for the start of the week in `locale`. */
export function getLocaleWeekStart(locale = 'en'): number {
  const resolved = resolveCopyLocale(locale) ?? 'en';
  try {
    const loc = new Intl.Locale(resolved) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info && typeof info.firstDay === 'number') return info.firstDay;
    const region = loc.maximize().region?.toUpperCase();
    if (region && SATURDAY_FIRST_REGIONS.has(region)) return 6;
    if (region && SUNDAY_FIRST_REGIONS.has(region)) return 7;
  } catch {
    /* default Monday */
  }
  return 1;
}


const IMPERIAL_CONVERSIONS: Readonly<
  Record<string, { unit: string; factor: number }>
> = {
  kilometer: { unit: 'mile', factor: 0.621371 },
  meter: { unit: 'foot', factor: 3.28084 },
  kilogram: { unit: 'pound', factor: 2.20462 },
  liter: { unit: 'gallon', factor: 0.264172 },
  celsius: { unit: 'fahrenheit', factor: 1 },
};


/**
 * Formats a numeric value as a localized currency or measurement unit.
 * Invalid currency or unit codes fall back to plain locale number formatting.
 */
export function formatCopyQuantity(
  amount: number,
  options: WarCopyQuantityOptions,
): string {
  if (!Number.isFinite(amount)) return '';
  const {
    locale,
    currency,
    unit,
    unitSystem,
    numberingSystem,
    numberFormat,
    unitDisplay = 'short',
  } = options;
  const resolvedLocale = getLocaleWithNumberingSystem(locale, numberingSystem);
  const extra: Intl.NumberFormatOptions = { ...numberFormat };

  if (currency) {
    try {
      return new Intl.NumberFormat(resolvedLocale, {
        ...extra,
        style: 'currency',
        currency: currency.trim().toUpperCase(),
      }).format(amount);
    } catch {
      /* fall back below */
    }
  }

  if (unit) {
    const { targetUnit, converted } = computeTargetUnit(unit, amount, unitSystem);
    try {
      return new Intl.NumberFormat(resolvedLocale, {
        ...extra,
        style: 'unit',
        unit: targetUnit,
        unitDisplay,
      }).format(converted);
    } catch {
      /* fall back below */
    }
  }

  return formatCopyNumber(amount, {
    locale,
    numberingSystem,
    numberFormat,
  });
}

/** Computes target unit for formatCopyQuantity. */
function computeTargetUnit(unit: string, amount: number, unitSystem: string | undefined) {
  let targetUnit = unit.trim().toLowerCase();
  let converted = amount;
  if (unitSystem === 'imperial' && targetUnit in IMPERIAL_CONVERSIONS) {
    if (targetUnit === 'celsius') {
      converted = Math.round(((amount * 9) / 5 + 32) * 10) / 10;
      targetUnit = 'fahrenheit';
    } else {
      const conv = IMPERIAL_CONVERSIONS[targetUnit]!;
      converted = Math.round(amount * conv.factor * 10) / 10;
      targetUnit = conv.unit;
    }
  }
  return { targetUnit, converted };
}
