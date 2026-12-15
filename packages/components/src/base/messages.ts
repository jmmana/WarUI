// Built-in texts. Each component registers only its own English strings when
// its module loads; other languages are registered by the host with a
// synchronous import such as `@warlockcode/warui/locales/es`, so there is no
// flash of English text and no catalog of every component. The registry lives
// in the core, so `Messages` reads the same texts.
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import type { Message, MessageValues } from '@warlockcode/warui-core';

export { registerMessages } from '@warlockcode/warui-core/i18n/registry';

const pluralRules = new Map<string, Intl.PluralRules>();

function own<T>(
  values: Readonly<Record<string, T>>,
  key: string,
): T | undefined {
  return Object.hasOwn(values, key) ? values[key] : undefined;
}

function plural(locale: string, count: number): string {
  let rules = pluralRules.get(locale);
  if (!rules) pluralRules.set(locale, (rules = new Intl.PluralRules(locale)));
  return rules.select(count);
}

function render(
  message: Message,
  values: MessageValues,
  locale: string,
  count?: number,
): string {
  if (typeof message === 'string')
    return message.replace(
      /\{([\w-]+)\}|#/g,
      (match, key: string | undefined) => {
        if (key) return String(own(values, key) ?? match);
        return count === undefined ? match : formatNumber(count, locale);
      },
    );
  const argument = own(values, message.argument);
  if (message.type === 'select')
    return render(
      own(message.variants, String(argument)) ?? message.variants.other,
      values,
      locale,
      count,
    );
  const amount = typeof argument === 'number' ? argument : 0;
  const chosen =
    own(message.variants, `=${amount}`) ??
    own(message.variants, plural(locale, amount)) ??
    message.variants.other;
  return render(chosen, values, locale, amount);
}

/**
 * The text of `key` in `locale`, falling back to English and then to the key
 * itself. `{name}` slots, `#` and plural or select choices are filled from
 * `values`.
 */
export function lookupMessage(
  key: string,
  locale: string,
  values: MessageValues = {},
): string {
  const normalized = resolveLocale(locale);
  const message = registeredMessage(key, normalized);
  if (message !== undefined) return render(message, values, normalized);
  const fallback = registeredMessage(key, 'en');
  return fallback === undefined ? key : render(fallback, values, 'en');
}
