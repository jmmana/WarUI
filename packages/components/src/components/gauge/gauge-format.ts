export const formatters = new Map<string, Intl.NumberFormat>();

export function formatter(
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = locale + JSON.stringify(options);
  let found = formatters.get(key);
  if (found) formatters.delete(key);
  else {
    try {
      found = new Intl.NumberFormat(locale, options);
    } catch {
      found = new Intl.NumberFormat('en');
    }
    if (formatters.size >= 50)
      formatters.delete(formatters.keys().next().value!);
  }
  formatters.set(key, found);
  return found;
}
