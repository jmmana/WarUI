import type { Message } from './catalog.js';
import { resolveLocale } from './locale.js';

type Strings = Readonly<Record<string, Message>>;

// Language subtag → key → text. Components register only their own texts, so a
// bundle carries the texts of the components it contains and nothing else.
const languages = new Map<string, Map<string, Message>>();
const subtags = new Map<string, string>();

/** The language subtag of a locale (`es` for `es-MX`); invalid tags count as English. */
export function messageLanguage(locale: string): string {
  let code = subtags.get(locale);
  if (code === undefined) {
    code = new Intl.Locale(resolveLocale(locale)).language;
    subtags.set(locale, code);
  }
  return code;
}

/**
 * Registers built-in texts of one component for one language. Each component
 * registers its English texts when its module loads; other languages come from
 * synchronous imports such as `@warlockcode/warui/locales/es`. Registering the
 * same key again replaces its text.
 */
export function registerMessages(
  component: string,
  locale: string,
  strings: Strings,
): void {
  const code = messageLanguage(locale);
  let texts = languages.get(code);
  if (!texts) languages.set(code, (texts = new Map<string, Message>()));
  for (const [key, message] of Object.entries(strings)) texts.set(key, message);
}

/** The registered text of `key` in the language of `locale`, without fallback. */
export function registeredMessage(
  key: string,
  locale: string,
): Message | undefined {
  return languages.get(messageLanguage(locale))?.get(key);
}
