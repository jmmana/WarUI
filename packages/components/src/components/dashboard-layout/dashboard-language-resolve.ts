/** Which catalog a key comes from: override, locale, its base language, fallbacks, English. */
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import { devWarn } from '../../base/dev-warn.js';
import {
  DEFAULT_MESSAGES,
  getMessageCategory,
} from './dashboard-language-catalog.js';
import {
  formatDashboardMessage,
  type DashboardFormatOptions,
} from './dashboard-language-format.js';
import type {
  DashboardCatalog,
  DashboardLanguageOptions,
  DashboardMessage,
  DashboardMessageSource,
} from './dashboard-language-types.js';

interface Found {
  message: DashboardMessage;
  source: DashboardMessageSource;
}

export interface ResolverContext {
  options: DashboardLanguageOptions;
  getLocale(): string;
  /** The `messages` property of the element. */
  getOwnMessages(): DashboardCatalog | null | undefined;
  getFormat(): DashboardFormatOptions;
  emitMissing(key: string, locale: string): void;
}

const getBase = (locale: string) => locale.split('-')[0]!;

export class DashboardResolver {
  private readonly missing = new Set<string>();
  private readonly warned = new Set<string>();
  /** Answers of the adapter during one draw. */
  private memo: Map<string, string> | undefined;

  constructor(private readonly context: ResolverContext) {}

  /** Keeps the answers of the adapter from now until `closePass`. */
  openPass(): void {
    this.memo = new Map();
  }

  closePass(): void {
    this.memo = undefined;
  }

  applyWarning(message: string): void {
    if (this.warned.has(message)) return;
    this.warned.add(message);
    devWarn('war-dashboard-layout', message);
  }

  /** The locales tried after the active one and its language. */
  private getFallbackChain(locale: string): string[] {
    const { fallbackLocales = [] } = this.context.options;
    if (Array.isArray(fallbackLocales))
      return [...new Set(fallbackLocales as readonly string[])];
    const next = fallbackLocales as Record<string, string>;
    const seen = [locale];
    let at = next[locale] ?? next[getBase(locale)];
    while (at) {
      if (seen.includes(at)) {
        this.applyWarning(`The fallback locales go in a circle at "${at}".`);
        break;
      }
      seen.push(at);
      at = next[at];
    }
    return seen.slice(1);
  }

  /** The entry of the active locale, or of its language. */
  private getActive(key: string, locale: string): Found | undefined {
    const { options } = this.context;
    const override =
      this.context.getOwnMessages()?.[key] ?? options.messages?.[key];
    if (override !== undefined)
      return { message: override, source: 'override' };
    const own =
      options.catalogs?.[locale]?.[key] ??
      options.catalogs?.[getBase(locale)]?.[key] ??
      (options.mergeStrategy === 'replace'
        ? undefined
        : registeredMessage(key, locale));
    return own === undefined ? undefined : { message: own, source: 'base' };
  }

  /** The entry further down the chain; the key itself when nothing has it. */
  private getFallback(key: string, locale: string): Found {
    const { options } = this.context;
    let message = options.fallbackMessages?.[key];
    for (const next of this.getFallbackChain(locale)) {
      if (message !== undefined) break;
      message = options.catalogs?.[next]?.[key] ?? registeredMessage(key, next);
    }
    message ??= DEFAULT_MESSAGES[key];
    return message === undefined
      ? { message: key, source: 'missing' }
      : { message, source: 'fallback' };
  }

  private applyMissing(key: string, locale: string): void {
    const id = `${locale}|${key}`;
    if (this.missing.has(id)) return;
    this.missing.add(id);
    this.applyWarning(`No text for "${key}" in "${locale}".`);
    this.context.options.onMissingMessage?.(key, locale);
    this.context.emitMissing(key, locale);
  }

  /** The keys met so far that the active locale did not have, as `locale|key`. */
  getMissing(): string[] {
    return [...this.missing];
  }

  /** The template of a key, without values. */
  getEntry(key: string): Found {
    const locale = this.context.getLocale();
    const active = this.getActive(key, locale);
    if (active) return active;
    // English in an English page is the catalog itself, not a gap.
    const found = this.getFallback(key, locale);
    if (getBase(locale) === 'en' && found.source !== 'missing')
      return { ...found, source: 'base' };
    this.applyMissing(key, locale);
    const strategy = this.context.options.missingMessageStrategy;
    if (strategy === 'key') return { message: key, source: 'missing' };
    return found;
  }

  private formatEntry(
    key: string,
    message: DashboardMessage,
    values: Record<string, unknown>,
  ): string {
    return formatDashboardMessage(message, values, this.context.getLocale(), {
      ...this.context.getFormat(),
      onUnknown: (name) =>
        this.applyWarning(`"${key}" has no value for {${name}}.`),
    });
  }

  private formatOwn(key: string, values: Record<string, unknown>): string {
    const { message, source } = this.getEntry(key);
    const text = this.formatEntry(key, message, values);
    const isName = getMessageCategory(key) === 'aria';
    if (!text && isName)
      this.applyWarning(`"${key}" is empty and names a control.`);
    const { missingMessageStrategy } = this.context.options;
    const isMarked =
      missingMessageStrategy === 'marker' &&
      !isName &&
      (source === 'fallback' || source === 'missing') &&
      this.missing.has(`${this.context.getLocale()}|${key}`);
    return isMarked ? `⟦${text}⟧` : text;
  }

  private formatAdapted(key: string, values: Record<string, unknown>): string {
    const fallback = DEFAULT_MESSAGES[key] ?? key;
    const text = this.formatEntry(key, fallback, values);
    try {
      const answer = this.context.options.translate!(
        key,
        values,
        text,
        this.context.getLocale(),
      );
      if (answer === undefined) return text;
      if (typeof answer !== 'string')
        this.applyWarning(`translate("${key}") did not return a string.`);
      return String(answer as string);
    } catch (error) {
      this.applyWarning(`translate("${key}") failed: ${String(error)}`);
      return text;
    }
  }

  /** The text of a key with its values. */
  formatText(key: string, values: Record<string, unknown> = {}): string {
    if (!this.context.options.translate) return this.formatOwn(key, values);
    const id = `${key}|${JSON.stringify(values)}`;
    const known = this.memo?.get(id);
    if (known !== undefined) return known;
    const text = this.formatAdapted(key, values);
    this.memo?.set(id, text);
    return text;
  }
}
