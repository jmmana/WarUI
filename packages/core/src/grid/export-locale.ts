/** GRID-A20-F17: locale-aware formatting for text export formats. */

export type ExportLocaleWarning =
  'unsupported-locale' | 'unsupported-time-zone';

export interface ExportLocaleOptions {
  /** BCP 47 tag. Falls back to the grid `locale`, then `en-US`. */
  readonly locale?: string;
  /** IANA time zone applied before formatting dates. Default: the runtime zone. */
  readonly timeZone?: string;
  /** Intl options for dates. Default: numeric year, 2-digit month and day, plus time when present. */
  readonly dateFormat?: Intl.DateTimeFormatOptions;
  /** Intl options for numbers. */
  readonly numberFormat?: Intl.NumberFormatOptions;
}

export interface ExportLocaleFormatter {
  readonly locale: string;
  readonly timeZone: string | undefined;
  readonly direction: 'ltr' | 'rtl';
  /** Value for the `lang` attribute of print and tagged PDF output. */
  readonly lang: string;
  formatNumber(value: number): string;
  formatDate(value: Date): string;
  /** Formats numbers and dates; returns undefined for other values. */
  format(value: unknown): string | undefined;
}

const rtlLanguages = new Set([
  'ar',
  'he',
  'fa',
  'ur',
  'ps',
  'sd',
  'ug',
  'yi',
  'dv',
  'ckb',
]);

/** Text direction of a locale: `rtl` for Arabic, Hebrew, Persian, Urdu and similar. */
export function localeDirection(locale: string): 'ltr' | 'rtl' {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getTextInfo?: () => { direction: 'ltr' | 'rtl' };
      textInfo?: { direction: 'ltr' | 'rtl' };
    };
    const reported = info.getTextInfo?.().direction ?? info.textInfo?.direction;
    if (reported) return reported;
    return rtlLanguages.has(info.language) ? 'rtl' : 'ltr';
  } catch {
    return 'ltr';
  }
}

function supported(locale: string): boolean {
  try {
    return Intl.NumberFormat.supportedLocalesOf(locale).length > 0;
  } catch {
    return false;
  }
}

/**
 * Locale precedence: `exportOptions.locale`, then the grid locale, then
 * `en-US`. An unsupported tag falls back to `en-US` and warns.
 */
export function resolveExportLocale(
  requested: string | undefined,
  gridLocale: string | undefined,
  warn: (code: ExportLocaleWarning) => void = () => undefined,
): string {
  const candidate = requested ?? gridLocale;
  if (candidate === undefined) return 'en-US';
  if (supported(candidate)) return candidate;
  warn('unsupported-locale');
  return 'en-US';
}

export function createExportLocaleFormatter(
  options: ExportLocaleOptions,
  gridLocale: string | undefined,
  warn: (code: ExportLocaleWarning) => void = () => undefined,
): ExportLocaleFormatter {
  const locale = resolveExportLocale(options.locale, gridLocale, warn);
  let timeZone = options.timeZone;
  if (timeZone !== undefined) {
    try {
      new Intl.DateTimeFormat(locale, { timeZone });
    } catch {
      warn('unsupported-time-zone');
      timeZone = 'UTC';
    }
  }
  const numbers = new Intl.NumberFormat(locale, options.numberFormat);
  const zone = timeZone !== undefined ? { timeZone } : {};
  // Intl rejects `dateStyle` mixed with field options, so an explicit
  // `dateFormat` replaces the defaults instead of extending them.
  const dateOnly = new Intl.DateTimeFormat(
    locale,
    options.dateFormat
      ? { ...options.dateFormat, ...zone }
      : { year: 'numeric', month: '2-digit', day: '2-digit', ...zone },
  );
  const dateTime = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    ...zone,
  });
  const clock = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
    ...(timeZone !== undefined && { timeZone }),
  });
  const explicitDate = options.dateFormat !== undefined;
  const formatDate = (value: Date): string => {
    if (!Number.isFinite(value.getTime())) return '';
    if (explicitDate) return dateOnly.format(value);
    const parts = clock.formatToParts(value);
    const midnight = parts.every(
      ({ type, value: part }) =>
        !['hour', 'minute', 'second'].includes(type) || Number(part) === 0,
    );
    return (midnight ? dateOnly : dateTime).format(value);
  };
  return {
    locale,
    timeZone,
    direction: localeDirection(locale),
    lang: locale,
    formatNumber: (value) => numbers.format(value),
    formatDate,
    format(value) {
      if (typeof value === 'number' && Number.isFinite(value))
        return numbers.format(value);
      if (value instanceof Date) return formatDate(value);
      return undefined;
    },
  };
}

export function hasLocaleOptions(options: ExportLocaleOptions): boolean {
  return (
    options.locale !== undefined ||
    options.timeZone !== undefined ||
    options.dateFormat !== undefined ||
    options.numberFormat !== undefined
  );
}
