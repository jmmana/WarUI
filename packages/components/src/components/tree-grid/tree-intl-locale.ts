import type {} from '@warlockcode/warui-core/i18n/messages/tree-grid';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import { TREE_MESSAGES } from './tree-intl-messages.js';
import { treeFormat } from './tree-a11y.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeIntlBase } from './tree-intl-base.js';

/** Locale, message lookup and formatting. */
export abstract class TreeIntlLocale extends TreeIntlBase {
  /** Changes the locale in place; the same locale is a no-op. */
  setLocale(locale: string): void {
    if (locale === this.locale) return;
    (this.grid as unknown as { locale: string }).locale = locale;
  }


  /** The active locale. */
  get locale(): string {
    return (
      (this.grid as unknown as { locale?: string }).locale ||
      this.grid.closest('[lang]')?.getAttribute('lang') ||
      'en'
    );
  }


  /** The locale chain: full tag, base language, then English. */
  chain(locale = this.locale): string[] {
    const base = locale.split('-')[0]!;
    return [...new Set([locale, base, 'en'])];
  }


  /** The overriding message of a key, or undefined when the defaults apply. */
  resolve(key: string): string | undefined {
    const own = this.g.localeText;
    if (own && Object.hasOwn(own, key)) return own[key];
    const bundles = this.g.messages;
    if (bundles) {
      for (const loc of this.chain())
        if (loc !== 'en' || this.hasLocale(loc)) {
          const b = bundles[loc];
          if (b && typeof b === 'object' && Object.hasOwn(b, key))
            return b[key];
        }
      const aria = bundles['aria'];
      if (aria && typeof aria === 'object' && Object.hasOwn(aria, key))
        return aria[key];
      const flat = bundles[key];
      if (typeof flat === 'string') return flat;
    }
    return undefined;
  }


  protected hasLocale(loc: string): boolean {
    const b = this.g.messages?.[loc];
    return !!b && typeof b === 'object';
  }


  /** The template of a key: override, fallback bundle, English default. */
  template(key: string): string {
    const own = this.resolve(key);
    if (own !== undefined) return own;
    const built = registeredMessage(`treeGrid.${key}`, this.locale);
    if (typeof built === 'string') return built;
    if (this.expectsBundle()) this.noteMissing(key);
    const fb = this.g.messageFallback;
    if (fb && Object.hasOwn(fb, key)) return fb[key]!;
    return TREE_MESSAGES[key] ?? key;
  }


  protected expectsBundle(): boolean {
    const m = this.g.messages;
    const hasBundle =
      !!m && Object.values(m).some((v) => typeof v === 'object');
    return hasBundle || this.locale.split('-')[0] !== 'en';
  }


  protected noteMissing(key: string): void {
    const sig = `${this.locale}|${key}`;
    if (this.missing.has(sig)) return;
    this.missing.add(sig);
    const detail = { key, locale: this.locale };
    this.g.onMissingMessage?.(detail);
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('missing-message', detail, { cancelable: false });
  }


  /** A formatted message in the active locale. */
  getMessage(key: string, vars: Record<string, string | number> = {}): string {
    return this.formatMessage(this.template(key), vars);
  }


  /** A built-in text of one key; `fallback` is its English form. */
  getBuiltInText(
    key: string,
    fallback: string,
    vars: Record<string, string | number> = {},
  ): string {
    const found = this.getMessage(key, vars);
    return found === key ? this.formatMessage(fallback, vars) : found;
  }


  /** Formats a template or message key: placeholders and plurals, escaped on request. */
  formatMessage(
    template: string,
    vars: Record<string, string | number> = {},
    options: { escape?: boolean } = {},
  ): string {
    const known =
      Object.hasOwn(TREE_MESSAGES, template) ||
      this.resolve(template) !== undefined;
    return treeFormat(
      known ? this.template(template) : template,
      { ...this.g.messageArgs, ...vars },
      this.locale,
      {
        plural: this.g.pluralRules,
        escape: options.escape,
        warn: (m) => devWarn('war-tree-grid', m),
      },
    );
  }
}
