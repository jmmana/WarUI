/** Keeps up to 64 formatters, one per locale and set of options. */
export function cached<Options extends object, Formatter>(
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

export interface FormatCountOptions {
  /** Use compact notation (`1.2K`, `1,2 mil`) for counts that are not capped. */
  compact?: boolean;
}

/**
 * Formats a badge, chip or overflow count. Values above `max` collapse to
 * `"<max>+"` (for example `"99+"`). `NaN`, infinities and negative values
 * format as `0`; fractions are truncated. A missing or non-positive `max`
 * disables the cap.
 *
 * @param value Count to display.
 * @param max Largest count shown literally.
 * @param locale BCP 47 locale used for digits and compact units.
 * @param options Extra formatting options.
 * @returns The localized text.
 * @example
 * formatCount(120, 99, 'en'); // "99+"
 * formatCount(1200, undefined, 'en', { compact: true }); // "1.2K"
 */
export function formatCount(
  value: number,
  max: number | undefined,
  locale: string,
  options: FormatCountOptions = {},
): string {
  const count = Number.isFinite(value) && value > 0 ? Math.trunc(value) : 0;
  const cap =
    typeof max === 'number' && Number.isFinite(max) && max > 0
      ? Math.trunc(max)
      : undefined;
  const notation = options.compact ? 'compact' : 'standard';
  if (cap !== undefined && count > cap)
    return `${formatNumber(cap, locale, { notation })}+`;
  return formatNumber(count, locale, { notation });
}

/** Formats a ratio as a percentage. */
export function formatPercent(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  return formatNumber(value, locale, { ...options, style: 'percent' });
}

/** An invalid date has no text (`Intl` would throw); undefined still means now. */
const formatInstant = (
  value: Date | number,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string =>
  value !== undefined && Number.isNaN(Number(value))
    ? ''
    : dateTimeFormatter(locale, options).format(value);

/** Formats a date (medium style by default, in `options.timeZone`); "" if invalid. */
export function formatDate(
  value: Date | number,
  locale: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
): string {
  return formatInstant(value, locale, options);
}

/** Formats a time (short style by default, in `options.timeZone`); "" if invalid. */
export function formatTime(
  value: Date | number,
  locale: string,
  options: Intl.DateTimeFormatOptions = { timeStyle: 'short' },
): string {
  return formatInstant(value, locale, options);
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
