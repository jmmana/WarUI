const formats = new Map<string, Intl.NumberFormat>();

/** One `Intl.NumberFormat` per locale and option set. */
export function buttonNumberFormat(
  locale: string | undefined,
  options: Intl.NumberFormatOptions & { numberingSystem?: string } = {},
): Intl.NumberFormat {
  const key = `${locale ?? ''}|${JSON.stringify(options)}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale || undefined, options);
    formats.set(key, format);
  }
  return format;
}

/** Canonical form of a BCP 47 tag, or `undefined` when it is invalid. */
export function canonicalLocale(tag: string | undefined): string | undefined {
  if (!tag) return undefined;
  try {
    return Intl.getCanonicalLocales(tag)[0];
  } catch {
    return undefined;
  }
}

const RTL_SCRIPTS = new Set(['Arab', 'Hebr', 'Thaa', 'Syrc', 'Nkoo', 'Adlm']);

export function localeDirection(tag: string): 'ltr' | 'rtl' {
  const script = new Intl.Locale(tag).maximize().script ?? '';
  return RTL_SCRIPTS.has(script) ? 'rtl' : 'ltr';
}

/** Direction of the first strongly directional character. */
export function firstStrongDirection(text: string): 'ltr' | 'rtl' {
  const strong = /\p{L}/u.exec(text)?.[0];
  return strong &&
    /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Thaana}\p{Script=Syriac}\p{Script=Nko}\p{Script=Adlam}]/u.test(
      strong,
    )
    ? 'rtl'
    : 'ltr';
}
