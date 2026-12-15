import { formatNumber, pluralRules } from './formatters.js';
import { resolveLocale } from './locale.js';
import { en as base } from './messages/common.js';
import { messageLanguage, registeredMessage } from './registry.js';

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

/** Formats one message template (string, plural or select) for a locale. */
export function formatMessage(
  message: Message,
  locale: string,
  values: MessageValues = {},
): string {
  return render(message, values, resolveLocale(locale));
}

const pluralCategories = new Set([
  'zero',
  'one',
  'two',
  'few',
  'many',
  'other',
]);

/** Returns the problems of a message template; an empty list means it is valid. */
export function validateMessage(message: unknown): string[] {
  if (typeof message === 'string') {
    const open = message.split('{').length - 1;
    const close = message.split('}').length - 1;
    return open === close ? [] : ['Unbalanced braces'];
  }
  if (typeof message !== 'object' || message === null)
    return ['A message must be a string or a plural/select object'];
  const { type, argument, variants } = message as Record<string, unknown>;
  if (type !== 'plural' && type !== 'select') return ['Unknown message type'];
  const issues: string[] = [];
  if (typeof argument !== 'string' || !argument)
    issues.push('Missing argument name');
  if (typeof variants !== 'object' || variants === null)
    return [...issues, 'Missing variants'];
  if (!Object.hasOwn(variants, 'other')) issues.push('Missing "other" variant');
  for (const [name, variant] of Object.entries(variants)) {
    if (
      type === 'plural' &&
      !pluralCategories.has(name) &&
      !/^=\d+$/.test(name)
    )
      issues.push(`Unknown plural category "${name}"`);
    issues.push(...validateMessage(variant));
  }
  return issues;
}

export type LocaleLoader = () => Promise<MessageCatalog>;

const baseEnglish: MessageCatalog = base;

/**
 * Formats built-in texts with ICU-style plural and select choices. Texts come
 * from the registry each component fills with its own English strings, from
 * locale modules such as `@warlockcode/warui/locales/es`, from `loaders` and
 * from `register`. It imports no catalog of every component.
 */
export class Messages {
  private readonly loaded = new Map<string, MessageCatalog>();
  private readonly pending = new Map<string, Promise<MessageCatalog>>();
  private readonly overrides = new Map<string, MessageCatalog>();

  constructor(
    private readonly loaders: Readonly<Record<string, LocaleLoader>> = {},
    private readonly development = false,
  ) {}

  async load(locale: string): Promise<void> {
    const key = messageLanguage(locale);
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

  /**
   * Replaces or adds messages for a language, on top of the built-in catalog.
   * Invalid templates are skipped and reported by key.
   */
  register(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const code = messageLanguage(locale);
    const accepted: Record<string, Message> = {
      ...this.overrides.get(code),
    };
    const rejected: Record<string, string[]> = {};
    for (const [key, message] of Object.entries(catalog)) {
      const issues = validateMessage(message);
      if (issues.length) rejected[key] = issues;
      else accepted[key] = message as Message;
    }
    this.overrides.set(code, accepted);
    return rejected;
  }

  /** Whether a language has its own text for a key, without the English fallback. */
  has(key: string, locale: string): boolean {
    return this.find(key, messageLanguage(locale)) !== undefined;
  }

  format(key: string, locale: string, values: MessageValues = {}): string {
    const normalized = resolveLocale(locale);
    const message = this.find(key, messageLanguage(normalized));
    if (message !== undefined) return render(message, values, normalized);
    if (this.development)
      console.warn(`Missing WarUI message "${key}" for ${normalized}`);
    const fallback = this.find(key, 'en');
    return fallback === undefined ? key : render(fallback, values, 'en');
  }

  private find(key: string, code: string): Message | undefined {
    const overrides = this.overrides.get(code);
    const catalog = this.loaded.get(code);
    return (
      (overrides && own(overrides, key)) ??
      (catalog && own(catalog, key)) ??
      registeredMessage(key, code) ??
      (code === 'en' ? own(baseEnglish, key) : undefined)
    );
  }
}
