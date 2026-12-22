import {
  type Message,
  type MessageValues,
  validateMessage,
} from '@warlockcode/warui-core';
import {
  IMPERIAL_CONVERSIONS,
  type WarTextAreaDateOptions,
  type WarTextAreaQuantityOptions,
} from './text-area-i18n-types.js';
import {
  formatTextAreaNumber,
  getValidBcp47Locale,
  applyNumberingSystem,
} from './text-area-i18n-normalize.js';

/** Converts an amount and unit to the imperial system when requested and a conversion exists. */
function convertUnitForSystem(
  amount: number,
  rawUnit: string,
  unitSystem: WarTextAreaQuantityOptions['unitSystem'],
): { unit: string; amount: number } {
  let targetUnit = rawUnit;
  let converted = amount;
  if (unitSystem === 'imperial' && targetUnit in IMPERIAL_CONVERSIONS) {
    if (targetUnit === 'celsius') {
      converted = (amount * 9) / 5 + 32;
      targetUnit = 'fahrenheit';
    } else {
      const conv = IMPERIAL_CONVERSIONS[targetUnit]!;
      converted = Math.round(amount * conv.factor * 10) / 10;
      targetUnit = conv.unit;
    }
  }
  return { unit: targetUnit, amount: converted };
}

/** Formats a currency, measurement unit, or plain localized quantity with safe fallbacks. */
export function formatTextAreaQuantity(
  amount: number,
  options: WarTextAreaQuantityOptions,
): string {
  if (!Number.isFinite(amount)) return '';
  const locale = applyNumberingSystem(options.locale, options.numberingSystem);
  const baseOpts: Intl.NumberFormatOptions = { ...options.numberFormat };
  delete baseOpts.style;
  delete baseOpts.currency;
  delete baseOpts.unit;

  const currency = options.currency?.trim().toUpperCase();
  if (currency) {
    try {
      return new Intl.NumberFormat(locale, {
        ...baseOpts,
        style: 'currency',
        currency,
        ...(options.currencyDisplay
          ? { currencyDisplay: options.currencyDisplay }
          : {}),
      }).format(amount);
    } catch {
      // Unknown currency falls back to plain localized number.
    }
  }

  const rawUnit = options.unit?.trim().toLowerCase();
  if (rawUnit) {
    const target = convertUnitForSystem(amount, rawUnit, options.unitSystem);
    try {
      return new Intl.NumberFormat(locale, {
        ...baseOpts,
        style: 'unit',
        unit: target.unit,
        unitDisplay: options.unitDisplay ?? 'short',
      }).format(target.amount);
    } catch {
      // Unknown unit falls back to plain localized number.
    }
  }

  return formatTextAreaNumber(amount, {
    locale,
    numberFormat: options.numberFormat,
  });
}

/** Formats a Date, timestamp, or ISO string using locale, dateFormat, calendar, timeZone, and numberingSystem. @exception default-path */
export function formatTextAreaDate(
  value: Date | number | string | undefined,
  options: WarTextAreaDateOptions,
): string | undefined {
  if (value === undefined || value === '') return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  const locale = applyNumberingSystem(options.locale, options.numberingSystem);
  const base: Intl.DateTimeFormatOptions = {
    dateStyle: options.dateFormat ? undefined : 'medium',
    ...options.dateFormat,
  };
  if (options.calendar?.trim()) base.calendar = options.calendar.trim();
  if (options.timeZone?.trim()) base.timeZone = options.timeZone.trim();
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

/** Returns the first day of the week (1 = Monday .. 7 = Sunday) for a locale. */
export function getLocaleWeekStart(locale: string): number {
  const valid = getValidBcp47Locale(locale) ?? 'en';
  try {
    const loc = new Intl.Locale(valid) as Intl.Locale & {
      getWeekInfo?: () => { firstDay?: number };
      weekInfo?: { firstDay?: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info?.firstDay && info.firstDay >= 1 && info.firstDay <= 7) {
      return info.firstDay;
    }
  } catch {
    // Fallback below.
  }
  const region = new Intl.Locale(valid).maximize().region ?? 'US';
  if (
    region === 'SA' ||
    region === 'US' ||
    region === 'CA' ||
    region === 'JP'
  ) {
    return 7;
  }
  if (region === 'AE' || region === 'EG' || region === 'IL') {
    return 6;
  }
  return 1;
}

function getOwnValue<T>(
  record: Readonly<Record<string, T>>,
  key: string,
): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

/** Replaces `{name}` placeholders and `#` with localized values. */
function fillMessagePlaceholders(
  template: string,
  values: MessageValues,
  locale: string,
  numberFormat: Intl.NumberFormatOptions | undefined,
  pluralCount: number | undefined,
): string {
  return template.replace(/\{([\w-]+)\}|#/g, (match, key: string | undefined) => {
    if (key) {
      const val = getOwnValue(values, key);
      if (val === undefined) return match;
      if (typeof val === 'number') {
        return formatTextAreaNumber(val, { locale, numberFormat });
      }
      return String(val);
    }
    return pluralCount === undefined
      ? match
      : formatTextAreaNumber(pluralCount, { locale, numberFormat });
  });
}

/** Picks the exact-count, plural-category or `other` variant for a count. */
function selectPluralVariant(
  variants: Record<string, Message>,
  rawCount: number,
  locale: string,
  pluralRules: Intl.PluralRulesOptions | undefined,
): Message {
  let category: Intl.LDMLPluralRule = 'other';
  try {
    category = new Intl.PluralRules(locale, pluralRules ?? {}).select(rawCount);
  } catch {
    category = new Intl.PluralRules('en').select(rawCount);
  }
  return (
    getOwnValue(variants, `=${rawCount}`) ??
    getOwnValue(variants, category) ??
    variants.other!
  );
}

/**
 * Formats a validated plain, plural, or select message template using locale
 * plural rules and localized numeric placeholders.
 */
export function formatTextAreaMessage(
  message: Message,
  locale: string,
  values: MessageValues = {},
  options: {
    numberingSystem?: string;
    numberFormat?: Intl.NumberFormatOptions;
    pluralRules?: Intl.PluralRulesOptions;
  } = {},
): string {
  if (validateMessage(message).length > 0) return '';
  const effectiveLocale = applyNumberingSystem(locale, options.numberingSystem);

  const renderNode = (node: Message, pluralCount?: number): string => {
    if (typeof node === 'string') {
      return fillMessagePlaceholders(node, values, effectiveLocale, options.numberFormat, pluralCount);
    }

    const arg = getOwnValue(values, node.argument);
    if (node.type === 'select') {
      const selected =
        getOwnValue(node.variants, String(arg)) ?? node.variants.other;
      return renderNode(selected, pluralCount);
    }

    const rawCount = typeof arg === 'number' && Number.isFinite(arg) ? arg : 0;
    const selected = selectPluralVariant(node.variants, rawCount, effectiveLocale, options.pluralRules);
    return renderNode(selected, rawCount);
  };

  return renderNode(message);
}
