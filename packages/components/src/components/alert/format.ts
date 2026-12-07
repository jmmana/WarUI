/** Plural forms keyed by CLDR category; `#` is replaced by the count. */
export interface WarAlertPluralForms {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

function safely<T>(run: (locale: string | undefined) => T, locale: string): T {
  try {
    return run(locale || undefined);
  } catch {
    return run(undefined);
  }
}

export function formatAlertNumber(
  value: number,
  locale: string,
  options?: Intl.NumberFormatOptions,
): string {
  return safely((l) => new Intl.NumberFormat(l, options).format(value), locale);
}

export function pluralMessage(
  count: number,
  forms: WarAlertPluralForms,
  locale: string,
): string {
  const category = safely((l) => new Intl.PluralRules(l).select(count), locale);
  const form = (count === 0 && forms.zero) || forms[category] || forms.other;
  return form.replaceAll('#', formatAlertNumber(count, locale));
}

/** Formats an ISO date; invalid zones or calendars fall back safely. */
export function formatAlertDate(
  value: string,
  locale: string,
  timeZone = '',
  calendar = '',
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const base: Intl.DateTimeFormatOptions = {
    dateStyle: 'medium',
    timeStyle: 'short',
  };
  try {
    return new Intl.DateTimeFormat(locale || undefined, {
      ...base,
      ...(timeZone ? { timeZone } : {}),
      ...(calendar ? { calendar } : {}),
    }).format(date);
  } catch {
    return safely((l) => new Intl.DateTimeFormat(l, base).format(date), locale);
  }
}
