import { cached } from './formatters.js';

const collator = cached(
  (locale: string, options: Intl.CollatorOptions) =>
    new Intl.Collator(locale, options),
);

/**
 * Orders two texts by the rules of the locale, for `Array.sort`. `sensitivity`
 * sets whether case and accents count; `numeric` puts "2" before "10".
 */
export function compareText(
  a: string,
  b: string,
  locale: string,
  options: Intl.CollatorOptions = {},
): number {
  return collator(locale, options).compare(a, b);
}
