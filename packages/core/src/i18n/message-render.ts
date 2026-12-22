import type { Message, MessageValues } from './catalog.js';
import { resolveLocale } from './locale.js';

// Only what drawing one message needs: it does not import `formatters`, so a
// component that shows plain texts carries no date or currency formatting.
const rules = new Map<string, Intl.PluralRules>();
const numbers = new Map<string, Intl.NumberFormat>();

/** The entry of `key` in `values`, ignoring inherited properties. */
export function getOwn<T>(
  values: Readonly<Record<string, T>>,
  key: string,
): T | undefined {
  return Object.hasOwn(values, key) ? values[key] : undefined;
}

function getPluralCategory(locale: string, count: number): string {
  let rule = rules.get(locale);
  if (!rule) rules.set(locale, (rule = new Intl.PluralRules(locale)));
  return rule.select(count);
}

function formatCountSlot(count: number, locale: string): string {
  let format = numbers.get(locale);
  if (!format) numbers.set(locale, (format = new Intl.NumberFormat(locale)));
  return format.format(count);
}

/** Fills `{name}` slots, `#` and plural or select choices; `locale` is already resolved. */
export function renderMessage(
  message: Message,
  values: MessageValues,
  locale: string,
  count?: number,
): string {
  if (typeof message === 'string')
    return message.replace(
      /\{([\w-]+)\}|#/g,
      (match, key: string | undefined) => {
        if (key) return String(getOwn(values, key) ?? match);
        return count === undefined ? match : formatCountSlot(count, locale);
      },
    );
  const argument = getOwn(values, message.argument);
  if (message.type === 'select')
    return renderMessage(
      getOwn(message.variants, String(argument)) ?? message.variants.other,
      values,
      locale,
      count,
    );
  const amount = typeof argument === 'number' ? argument : 0;
  const chosen =
    getOwn(message.variants, `=${amount}`) ??
    getOwn(message.variants, getPluralCategory(locale, amount)) ??
    message.variants.other;
  return renderMessage(chosen, values, locale, amount);
}

/** Formats one message template (string, plural or select) for a locale. */
export function formatMessage(
  message: Message,
  locale: string,
  values: MessageValues = {},
): string {
  return renderMessage(message, values, resolveLocale(locale));
}
