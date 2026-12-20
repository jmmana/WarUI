import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { type WarButtonGroupDateOptions, withNumberingSystem, SUNDAY_REGIONS, SATURDAY_REGIONS, type WarButtonGroupQuantityOptions, IMPERIAL_CONVERSIONS } from './button-group-i18n-formatting.js';

function resolveRelativeOffset(
  date: Date,
  reference: Date,
  preferredUnit?: Intl.RelativeTimeFormatUnit,
): { value: number; unit: Intl.RelativeTimeFormatUnit } {
  const diffSeconds = Math.round((date.getTime() - reference.getTime()) / 1000);
  if (preferredUnit) {
    const divisors: Readonly<Record<string, number>> = {
      second: 1,
      seconds: 1,
      minute: 60,
      minutes: 60,
      hour: 3600,
      hours: 3600,
      day: 86400,
      days: 86400,
      week: 604800,
      weeks: 604800,
      month: 2592000,
      months: 2592000,
      quarter: 7776000,
      quarters: 7776000,
      year: 31536000,
      years: 31536000,
    };
    const divisor = divisors[preferredUnit] ?? 86400;
    return {
      value: Math.round(diffSeconds / divisor),
      unit: preferredUnit,
    };
  }
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return { value: diffSeconds, unit: 'second' };
  if (abs < 3600) return { value: Math.round(diffSeconds / 60), unit: 'minute' };
  if (abs < 86400) return { value: Math.round(diffSeconds / 3600), unit: 'hour' };
  if (abs < 2592000) return { value: Math.round(diffSeconds / 86400), unit: 'day' };
  if (abs < 31536000) {
    return { value: Math.round(diffSeconds / 2592000), unit: 'month' };
  }
  return { value: Math.round(diffSeconds / 31536000), unit: 'year' };
}


/**
 * Formats a `Date`, timestamp, or ISO string using `Intl.DateTimeFormat`
 * (or `Intl.RelativeTimeFormat` when `relative` is enabled) with optional
 * `calendar`, `timeZone`, and `numberingSystem`. Invalid dates return `undefined`.
 */
export function formatButtonGroupDate(
  value: Date | number | string | undefined,
  options: WarButtonGroupDateOptions,
): string | undefined {
  if (value === undefined || value === '') return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  const locale = withNumberingSystem(options.locale, options.numberingSystem);

  if (options.relative) {
    const reference =
      options.relativeTo instanceof Date
        ? options.relativeTo
        : new Date(options.relativeTo ?? Date.now());
    if (!Number.isNaN(reference.getTime())) {
      const { value: offset, unit } = resolveRelativeOffset(
        date,
        reference,
        options.relativeUnit,
      );
      try {
        return new Intl.RelativeTimeFormat(locale, {
          numeric: 'auto',
        }).format(offset, unit);
      } catch {
        /* fall back to absolute formatting below */
      }
    }
  }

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


/**
 * Returns the first day of the week (`0` = Sunday, `1` = Monday, `6` = Saturday)
 * for the given BCP 47 locale using platform week info with a regional fallback.
 */
export function weekStartForLocale(locale: string): number {
  const normalized = resolveLocale(locale);
  try {
    const loc = new Intl.Locale(normalized) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info =
      typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
    if (info && typeof info.firstDay === 'number') {
      return info.firstDay === 7 ? 0 : info.firstDay;
    }
  } catch {
    /* fall back below */
  }
  try {
    const region = new Intl.Locale(normalized).maximize().region ?? '';
    if (SUNDAY_REGIONS.has(region)) return 0;
    if (SATURDAY_REGIONS.has(region)) return 6;
  } catch {
    /* ignore */
  }
  return 1;
}


/**
 * Formats a numeric value as a localised currency, measurement unit (with
 * optional metric-to-imperial conversion), or plain number.
 */
export function formatButtonGroupQuantity(
  amount: number,
  options: WarButtonGroupQuantityOptions,
): string {
  if (!Number.isFinite(amount)) return '';
  const targetLocale = withNumberingSystem(
    options.locale,
    options.numberingSystem,
  );
  const extra: Intl.NumberFormatOptions = { ...options.numberFormat };

  if (options.currency) {
    try {
      return new Intl.NumberFormat(targetLocale, {
        ...extra,
        style: 'currency',
        currency: options.currency.trim().toUpperCase(),
      }).format(amount);
    } catch {
      /* fall back below */
    }
  }

  if (options.unit) {
    let targetUnit = options.unit.trim().toLowerCase();
    let converted;
    ({ converted, targetUnit } = computeConverted(amount, options, targetUnit));
    try {
      return new Intl.NumberFormat(targetLocale, {
        ...extra,
        style: 'unit',
        unit: targetUnit,
        unitDisplay: options.unitDisplay ?? 'short',
      }).format(converted);
    } catch {
      /* fall back below */
    }
  }

  try {
    return new Intl.NumberFormat(targetLocale, extra).format(amount);
  } catch {
    return String(amount);
  }
}

/** Computes converted for formatButtonGroupQuantity. */
function computeConverted(amount: number, options: WarButtonGroupQuantityOptions, targetUnit: string) {
  let converted = amount;
  if (options.unitSystem === 'imperial' &&
    targetUnit in IMPERIAL_CONVERSIONS) {
    if (targetUnit === 'celsius') {
      converted = Math.round(((amount * 9) / 5 + 32) * 10) / 10;
      targetUnit = 'fahrenheit';
    } else {
      const conv = IMPERIAL_CONVERSIONS[targetUnit]!;
      converted = Math.round(amount * conv.factor * 10) / 10;
      targetUnit = conv.unit;
    }
  }
  return { converted, targetUnit };
}
