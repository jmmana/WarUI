import { type WarAnchorMessages, ES, EN } from './anchor-messages.js';
import type { WarAnchorItem } from './anchor-model.js';
import { getAnchorHost } from './anchor-host.js';
import { AnchorBaseDiagnostics } from './anchor-base-diagnostics.js';

/** Link, locale, text and meta helpers of the anchor. */
export abstract class AnchorBaseLocale extends AnchorBaseDiagnostics {
  private getLink(id: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(
      `[data-id="${CSS.escape(id)}"]`,
    );
  }

  /** Returns the locale from the lang attribute of the page. @exception default-path */
  private get locale(): string {
    const tag =
      this.closest('[lang]')?.getAttribute('lang') ||
      this.ownerDocument.documentElement.lang ||
      'en';
    try {
      return Intl.getCanonicalLocales(tag)[0]!;
    } catch {
      return 'en';
    }
  }

  /** Returns a translated message with its values filled in. @exception default-path */
  private getText(
    key: keyof WarAnchorMessages,
    values: Record<string, string> = {},
  ): string {
    const host = getAnchorHost(this);
    let text =
      host.messages?.[key] ?? (this.locale.startsWith('es') ? ES : EN)[key];
    for (const [name, value] of Object.entries(values))
      text = text.replace(`{${name}}`, value);
    return host.pseudoLocale ? `[${text.replace(/[aeiou]/g, '$&$&')}]` : text;
  }

  private getMeta(item: WarAnchorItem): string {
    const host = getAnchorHost(this);
    const locale = this.locale;
    const digits = host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {};
    const number = (value: number, options: Intl.NumberFormatOptions = {}) =>
      new Intl.NumberFormat(locale, {
        ...host.numberFormat,
        ...options,
        ...digits,
      }).format(value);
    const parts: string[] = [];
    if (item.count !== undefined) parts.push(number(item.count));
    if (item.amount !== undefined)
      parts.push(
        number(
          item.amount,
          item.currency
            ? { style: 'currency', currency: item.currency }
            : item.unit
              ? { style: 'unit', unit: item.unit }
              : {},
        ),
      );
    if (item.date !== undefined)
      parts.push(
        new Intl.DateTimeFormat(locale, {
          ...host.dateFormat,
          ...digits,
          ...(host.calendar ? { calendar: host.calendar } : {}),
          ...(host.timeZone ? { timeZone: host.timeZone } : {}),
        }).format(new Date(item.date)),
      );
    return parts.join(' · ');
  }

  /** Returns the heading text, using the plural forms when set. @exception default-path */
  private getHeadingText(count: number): string {
    const host = getAnchorHost(this);
    if (!host.pluralMessages) return host.heading;
    const rule = new Intl.PluralRules(this.locale).select(count);
    return (
      host.pluralMessages[rule] ??
      host.pluralMessages.other ??
      ''
    ).replace('{count}', new Intl.NumberFormat(this.locale).format(count));
  }
}
