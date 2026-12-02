import { formatNumber, pluralRules } from './formatters.js';
import { resolveLocale } from './locale.js';

type Variants = Readonly<Record<string, Message> & { other: Message }>;
export type Message =
  | string
  | {
      type: 'plural' | 'select';
      argument: string;
      variants: Variants;
    };
export type MessageCatalog = Readonly<Record<string, Message>>;
export type MessageValues = Readonly<Record<string, string | number>>;

export const english = {
  close: 'Close',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Copy failed',
  copyDenied: 'Permission to use the clipboard was denied',
  copyUnsupported: 'Copying is not supported here',
  copyEmpty: 'Nothing to copy',
  copyManual: 'Select the text and copy it',
  loading: 'Loading',
  empty: 'No results',
  selected: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# item selected', other: '# items selected' },
  },
} satisfies MessageCatalog;

function own<T>(
  values: Readonly<Record<string, T>>,
  key: string,
): T | undefined {
  return Object.hasOwn(values, key) ? values[key] : undefined;
}

function render(
  message: Message,
  values: MessageValues,
  locale: string,
  plural?: number,
): string {
  if (typeof message === 'string') {
    return message.replace(
      /\{([\w-]+)\}|#/g,
      (match, key: string | undefined) => {
        if (key) return String(own(values, key) ?? match);
        return plural === undefined ? match : formatNumber(plural, locale);
      },
    );
  }
  const argument = own(values, message.argument);
  if (message.type === 'select') {
    return render(
      own(message.variants, String(argument)) ?? message.variants.other,
      values,
      locale,
      plural,
    );
  }
  const count = typeof argument === 'number' ? argument : 0;
  const selected =
    own(message.variants, `=${count}`) ??
    own(message.variants, pluralRules(locale, {}).select(count)) ??
    message.variants.other;
  return render(selected, values, locale, count);
}

export type LocaleLoader = () => Promise<MessageCatalog>;

function language(locale: string): string {
  return new Intl.Locale(locale).language;
}

/** Loads language catalogs on demand and formats ICU-style message choices. */
export class Messages {
  private readonly loaded = new Map<string, MessageCatalog>([['en', english]]);
  private readonly pending = new Map<string, Promise<MessageCatalog>>();

  constructor(
    private readonly loaders: Readonly<Record<string, LocaleLoader>> = {
      es: async () => (await import('./es.js')).spanish,
    },
    private readonly development = false,
  ) {}

  async load(locale: string): Promise<void> {
    const key = language(resolveLocale(locale));
    if (this.loaded.has(key)) return;
    const loader = own(this.loaders, key);
    if (!loader) return;
    let task = this.pending.get(key);
    if (!task) {
      task = Promise.resolve().then(loader);
      this.pending.set(key, task);
    }
    try {
      this.loaded.set(key, await task);
    } finally {
      if (this.pending.get(key) === task) this.pending.delete(key);
    }
  }

  format(key: string, locale: string, values: MessageValues = {}): string {
    const normalized = resolveLocale(locale);
    const code = language(normalized);
    const catalog = this.loaded.get(code);
    const message = catalog && own(catalog, key);
    if (message !== undefined) return render(message, values, normalized);
    if (this.development)
      console.warn(`Missing WarUI message "${key}" for ${normalized}`);
    const fallback = own(english, key);
    return fallback === undefined ? key : render(fallback, values, 'en');
  }
}
