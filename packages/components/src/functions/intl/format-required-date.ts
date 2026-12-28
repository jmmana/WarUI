import { formatDate } from '@warlockcode/warui-core/i18n/formatters';

/** Formats a date and throws a RangeError for an invalid one, for callers that report it. */
export function formatRequiredDate(
  value: Date | number,
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  const text = formatDate(value, locale, options);
  if (!text) throw new RangeError('Invalid time value');
  return text;
}
