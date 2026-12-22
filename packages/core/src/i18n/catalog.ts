import { resolveLocale } from './locale.js';
import { getOwn, renderMessage } from './message-render.js';
import { validateMessage } from './message-validate.js';
import { en as base } from './messages/common.js';
import { messageLanguage, registeredMessage } from './registry.js';

// The pure functions live in their own modules: a component that only formats
// or validates a template does not load the `Messages` class.
export { formatMessage } from './message-render.js';
export { validateMessage } from './message-validate.js';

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
    const loader = getOwn(this.loaders, key);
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
    if (message !== undefined) return renderMessage(message, values, normalized);
    if (this.development)
      console.warn(`Missing WarUI message "${key}" for ${normalized}`);
    const fallback = this.find(key, 'en');
    return fallback === undefined ? key : renderMessage(fallback, values, 'en');
  }

  private find(key: string, code: string): Message | undefined {
    const overrides = this.overrides.get(code);
    const catalog = this.loaded.get(code);
    return (
      (overrides && getOwn(overrides, key)) ??
      (catalog && getOwn(catalog, key)) ??
      registeredMessage(key, code) ??
      (code === 'en' ? getOwn(baseEnglish, key) : undefined)
    );
  }
}
