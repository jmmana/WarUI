// Built-in texts. Each component registers only its own English strings when
// its module loads; other languages are registered by the host with a
// synchronous import such as `@warlockcode/warui/locales/es`, so there is no
// flash of English text and no catalog of every component. The registry lives
// in the core, so `Messages` reads the same texts.
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { renderMessage as render } from '@warlockcode/warui-core/i18n/message-render';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import type { MessageValues } from '@warlockcode/warui-core';

export { registerMessages } from '@warlockcode/warui-core/i18n/registry';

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
