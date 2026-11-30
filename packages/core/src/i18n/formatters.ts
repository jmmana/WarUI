function cached<Options extends object, Formatter>(
  create: (locale: string, options: Options) => Formatter,
) {
  const entries = new Map<string, Formatter>();
  return (locale: string, options: Options): Formatter => {
    const normalized = Object.entries(options).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    const key = JSON.stringify([locale, normalized]);
    const previous = entries.get(key);
    if (previous !== undefined) return previous;
    const next = create(locale, options);
    if (entries.size >= 64) {
      const oldest = entries.keys().next().value;
      if (oldest !== undefined) entries.delete(oldest);
    }
    entries.set(key, next);
    return next;
  };
}

export const numberFormatter = cached(
  (locale: string, options: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(locale, options),
);
export const dateTimeFormatter = cached(
  (locale: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, options),
);
export const relativeTimeFormatter = cached(
  (locale: string, options: Intl.RelativeTimeFormatOptions) =>
    new Intl.RelativeTimeFormat(locale, options),
);
export const pluralRules = cached(
  (locale: string, options: Intl.PluralRulesOptions) =>
    new Intl.PluralRules(locale, options),
);

/** Formats a locale-sensitive number. */
export function formatNumber(
  value: number | bigint,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  return numberFormatter(locale, options).format(value);
}

/** Formats an amount using an ISO currency code. */
export function formatCurrency(
  value: number | bigint,
  currency: string,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  return formatNumber(value, locale, {
    ...options,
    style: 'currency',
    currency,
  });
}

/** Formats a ratio as a percentage. */
export function formatPercent(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  return formatNumber(value, locale, { ...options, style: 'percent' });
}

/** Formats a date, using a medium date style by default. */
export function formatDate(
  value: Date | number,
  locale: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
): string {
  return dateTimeFormatter(locale, options).format(value);
}

/** Formats a time, using a short time style by default. */
export function formatTime(
  value: Date | number,
  locale: string,
  options: Intl.DateTimeFormatOptions = { timeStyle: 'short' },
): string {
  return dateTimeFormatter(locale, options).format(value);
}

/** Formats a relative numeric offset. */
export function formatRelativeTime(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  locale: string,
  options: Intl.RelativeTimeFormatOptions = {},
): string {
  return relativeTimeFormatter(locale, options).format(value, unit);
}
