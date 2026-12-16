import { formats } from '../../components/button/button-intl.js';

/** One `Intl.NumberFormat` per locale and option set. */
export function getButtonNumberFormat(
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
