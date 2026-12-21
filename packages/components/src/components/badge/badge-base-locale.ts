import { isThenable, isAsyncIterable, isSubscribable } from './badge-source.js';
import { validLocale, localizeDigits, formatMeasure, parseDate, formatWhen, labelDirection, inheritedDirection, arrowMove } from './badge-locale.js';
import { summariseCount } from './reliability.js';
import { formatCount } from './badge-count.js';
import { resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { formatMessage } from '@warlockcode/warui-core';
import type { WarBadgeStatus } from './badge-types.js';
import { getBadgeHost } from './badge-host.js';
import { BadgeBaseLifecycle } from './badge-base-lifecycle.js';

/** Async source binding, language and number text of the badge. */
export abstract class BadgeBaseLocale extends BadgeBaseLifecycle {
  /** Subscribes to an async `value`; stale or cancelled sources are ignored. */
  private loadAsyncSource(): void {
    const host = getBadgeHost(this);
    host.closeAsyncSource();
    const source = host.asyncSource;
    const token = host.asyncToken;
    const live = (): boolean => token === host.asyncToken;
    const succeed = (next: unknown): void => {
      if (!live()) return;
      host.resolved = next;
      host.asyncStatus = 'ready';
    };
    const fail = (error: unknown): void => {
      if (!live()) return;
      host.asyncStatus = 'error';
      host.emit('error', error);
    };
    host.asyncStatus = 'loading';
    host.resolved = undefined;
    if (isThenable(source)) {
      source.then(succeed, fail);
    } else if (isAsyncIterable(source)) {
      const iterator = source[Symbol.asyncIterator]();
      host.cancelAsync = () => {
        void Promise.resolve(iterator.return?.()).catch(() => undefined);
      };
      void (async () => {
        try {
          for (;;) {
            const step = await iterator.next();
            if (!live() || step.done) return;
            succeed(step.value);
          }
        } catch (error) {
          fail(error);
        }
      })();
    } else if (isSubscribable(source)) {
      try {
        const subscription = source.subscribe({ next: succeed, error: fail });
        if (typeof subscription === 'function') host.cancelAsync = subscription;
        else if (subscription && typeof subscription.unsubscribe === 'function')
          host.cancelAsync = () => subscription.unsubscribe();
      } catch (error) {
        fail(error);
      }
    } else host.asyncStatus = 'idle';
  }
  private get isAsync(): boolean {
    const host = getBadgeHost(this);
    return host.asyncSource !== undefined;
  }
  private get language(): string | undefined {
    const host = getBadgeHost(this);
    return (
      validLocale(host.fixedLocale) ||
      validLocale(host.locale) ||
      this.lang ||
      this.ownerDocument.documentElement.lang ||
      undefined
    );
  }
  /** Locale of numbers and dates: the element locale, else the page language. */
  private get numberLocale(): string {
    const host = getBadgeHost(this);
    return validLocale(this.language) ?? host.i18n.locale;
  }
  /** Translated text of a built-in message. */
  private getMessage(key: string, values?: Record<string, string | number>): string {
    const host = getBadgeHost(this);
    return host.i18n.message(key, values);
  }
  /** Digits of the chosen numbering system; plain text when none is set. */
  private formatDigits(text: string): string {
    const host = getBadgeHost(this);
    return host.numberingSystem
      ? localizeDigits(text, this.numberLocale, host.numberingSystem)
      : text;
  }
  /** True when the count is formatted by the locale (currency, unit, options or `format="locale"`). */
  private get measured(): boolean {
    const host = getBadgeHost(this);
    return (
      host.format === 'locale' ||
      host.currency !== '' ||
      host.unit !== '' ||
      Object.keys(host.numberFormat ?? {}).length > 0
    );
  }
  private measure(n: number, long: boolean): string {
    const host = getBadgeHost(this);
    return formatMeasure(n, {
      locale: this.numberLocale,
      numberFormat: host.numberFormat ?? {},
      numberingSystem: host.numberingSystem,
      currency: host.currency,
      unit: host.unit,
      unitSystem: host.unitSystem,
      long,
    });
  }
  /** The count as shown: localised, capped or compact by `format`. */
  private formatShownCount(n: number): string {
    const host = getBadgeHost(this);
    if (host.maxPoints > 0 && n > host.maxPoints)
      return this.formatDigits(
        summariseCount(n, {
          maxPoints: host.maxPoints,
          sampling: host.sampling,
          locale: this.language,
        }).text,
      );
    if (typeof host.formatter === 'function') {
      try {
        const custom = host.formatter(n);
        if (typeof custom === 'string') return custom;
      } catch (error) {
        host.handleFault('formatter', error);
      }
    }
    if (this.measured) return this.measure(n, false) || String(n);
    return this.formatDigits(
      formatCount(n, {
        max: host.max,
        format: host.format,
        locale: this.language,
      }),
    );
  }
  private get dateValue(): Date | undefined {
    const host = getBadgeHost(this);
    return parseDate(host.date);
  }
  private formatDateText(long: boolean): string {
    const host = getBadgeHost(this);
    return formatWhen(this.dateValue, {
      locale: this.numberLocale,
      dateFormat: host.dateFormat ?? (long ? { dateStyle: 'full' } : {}),
      calendar: host.calendar,
      timeZone: host.timeZone,
      numberingSystem: host.numberingSystem,
      relative: host.relativeDate,
      now: new Date(),
    });
  }
  /** Writing direction in use: pseudo mirror, `dir`, the locale, an ancestor or the page. */
  override get direction(): 'ltr' | 'rtl' {
    const host = getBadgeHost(this);
    if (host.pseudoLocale === 'mirror' || host.pseudoLocale === 'full')
      return 'rtl';
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    if (own === 'auto')
      return labelDirection(this.directionText) ?? host.i18n.direction;
    const locale = validLocale(host.locale);
    if (locale) return resolveDirection(locale);
    return inheritedDirection(this) ?? host.i18n.direction;
  }
  private get directionText(): string {
    const host = getBadgeHost(this);
    return host.slottedText || host.text.trim() || host.label.trim();
  }
  /** Moves for an arrow key in the current direction: horizontal arrows mirror in right-to-left text. */
  arrowMove(key: string): 'previous' | 'next' | undefined {
    return arrowMove(key, this.direction);
  }
  /** Replaces or adds messages for a language; returns the invalid keys with their problems. */
  setMessages(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const host = getBadgeHost(this);
    const rejected = host.catalog.register(locale, catalog);
    this.requestUpdate();
    return rejected;
  }
  /** Formats a message of the catalog (plain, plural or select) in the current language. */
  formatMessage(key: string, values?: Record<string, string | number>): string {
    const host = getBadgeHost(this);
    return host.i18n.message(key, values);
  }
  /** Plural category (`one`, `few`, …) of a count in the current language. */
  pluralCategory(count: number): Intl.LDMLPluralRule {
    const host = getBadgeHost(this);
    try {
      return new Intl.PluralRules(host.i18n.locale, host.pluralRules).select(
        count,
      );
    } catch {
      return new Intl.PluralRules(host.i18n.locale).select(count);
    }
  }
  /** Sorts labels by the locale's rules; empty or missing labels go last. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] {
    const host = getBadgeHost(this);
    let collator: Intl.Collator;
    try {
      collator = new Intl.Collator(this.numberLocale, host.collator);
    } catch {
      collator = new Intl.Collator(this.numberLocale);
    }
    return labels
      .map((label) => (typeof label === 'string' ? label : ''))
      .sort((a, b) =>
        a && b ? collator.compare(a, b) : Number(!a) - Number(!b),
      );
  }
  /** Name from the `messageFormat` template, rendered for the current count. */
  private get templateLabel(): string {
    const host = getBadgeHost(this);
    if (host.messageFormat == null) return '';
    const n = host.content.count ?? 0;
    try {
      return formatMessage(host.messageFormat, host.i18n.locale, { count: n });
    } catch {
      return '';
    }
  }
  /** The author's `label`, else the rendered `messageFormat`. */
  private get labelText(): string {
    const host = getBadgeHost(this);
    return host.label.trim() || this.templateLabel;
  }
  /** Translated name of a status. */
  private getStatusText(status: WarBadgeStatus): string {
    return this.getMessage(`badgeStatus${status[0]?.toUpperCase()}${status.slice(1)}`);
  }
}
