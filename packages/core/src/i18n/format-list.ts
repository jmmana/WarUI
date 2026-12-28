import { cached } from './formatters.js';

const listFormatter = cached(
  (locale: string, options: Intl.ListFormatOptions) =>
    new Intl.ListFormat(locale, options),
);

/** Joins items as the locale writes a list: "A, B, and C" (or "or" with `type`). */
export function formatList(
  items: Iterable<string>,
  locale: string,
  options: Intl.ListFormatOptions = {},
): string {
  return listFormatter(locale, options).format(items);
}
