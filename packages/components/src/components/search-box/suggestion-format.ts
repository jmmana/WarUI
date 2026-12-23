import { formatter, type MetaFormat } from './extras.js';

const conversions: Record<string, [string, string, number]> = {
  kilometer: ['imperial', 'mile', 0.621371],
  mile: ['metric', 'kilometer', 1.609344],
  kilogram: ['imperial', 'pound', 2.204623],
  pound: ['metric', 'kilogram', 0.453592],
};

/** Formats the date of a suggestion; invalid input gives an empty string. */
export function formatSuggestionDate(
  value: string | number | Date,
  options: MetaFormat,
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    if (options.dateFormat === 'relative')
      return formatter(options.locale).format(
        Math.round((date.getTime() - options.now) / 86_400_000),
        'day',
      );
    return new Intl.DateTimeFormat(options.locale, {
      dateStyle: options.dateFormat,
      ...(options.calendar && { calendar: options.calendar }),
      ...(options.timeZone && { timeZone: options.timeZone }),
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/** Formats the amount of a suggestion as money, a unit or a plain number. */
export function formatSuggestionAmount(
  value: number,
  options: MetaFormat,
): string {
  if (!Number.isFinite(value)) return '';
  let amount = value;
  let unit = options.unit;
  const conversion = conversions[unit];
  if (conversion && conversion[0] === options.unitSystem) {
    unit = conversion[1];
    amount *= conversion[2];
  }
  try {
    const style: Intl.NumberFormatOptions = options.currency
      ? { style: 'currency', currency: options.currency }
      : unit
        ? { style: 'unit', unit, maximumFractionDigits: 1 }
        : {};
    return new Intl.NumberFormat(options.locale, style).format(amount);
  } catch {
    return String(value);
  }
}

/** Shortens a label to `max` user-perceived characters without splitting any. */
export function abbreviate(text: string, max: number, locale: string): string {
  if (!(max > 0)) return text;
  const parts =
    typeof Intl.Segmenter === 'function'
      ? [...new Intl.Segmenter(locale || undefined).segment(text)].map(
          (part) => part.segment,
        )
      : [...text];
  return parts.length <= max
    ? text
    : `${parts
        .slice(0, Math.max(1, max - 1))
        .join('')
        .trimEnd()}…`;
}
