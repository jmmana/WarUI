import type { WarBackToTopScrollResult } from './back-to-top-types.js';
import { validLocale, resolvedLocale, inheritedDirection, resolvedDirection, formatWhen, formatMeasure, pluralCategory, abbreviateLabel, pseudoText, labelDirection, scriptLineHeight, arrowMove } from './back-to-top-locale.js';
import { type MessageValues, formatMessage as intlFormatMessage } from '@warlockcode/warui-core/i18n/catalog';
import { formatNumber as intlFormatNumber, formatRelativeTime as intlFormatRelativeTime } from '@warlockcode/warui-core/i18n/formatters';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { getBackToTopHost } from './back-to-top-host.js';
import { BackToTopBaseFeatures } from './back-to-top-base-features.js';

/** Locale, formatting and description helpers of the back-to-top button. */
export abstract class BackToTopBaseLocale extends BackToTopBaseFeatures {
  /** Re-reads the container and the page geometry, for dynamic content. */
  refresh(): void {
    const host = getBackToTopHost(this);
    host.syncBindings();
    host.syncVisibility();
  }
  /**
   * Scrolls to the `target` or the top of the tracked container. Resolves when
   * the scroll ends; it never rejects and never moves focus. A call during a
   * running scroll supersedes it.
   */
  scrollToTop(): Promise<WarBackToTopScrollResult> {
    const host = getBackToTopHost(this);
    return host.applyScroll('api', 'up');
  }
  /** Scrolls to the end of the tracked container; same contract as `scrollToTop()`. */
  scrollToBottom(): Promise<WarBackToTopScrollResult> {
    const host = getBackToTopHost(this);
    return host.applyScroll('api', 'down');
  }
  /** Shows the button regardless of the scroll position (sets `visible`). */
  show(): void {
    const host = getBackToTopHost(this);
    host.visible = true;
    host.syncVisibility();
  }
  /** Hides the button regardless of the scroll position (sets `visible`). */
  hide(): void {
    const host = getBackToTopHost(this);
    host.visible = false;
    host.syncVisibility();
  }
  /** Re-applies route-change behavior when a client router changes views. */
  notifyRouteChange(): void {
    const host = getBackToTopHost(this);
    host.handleRouteChange();
  }
  /** Scrolls to the next configured section, if one is available. */
  nextSection(): boolean {
    const host = getBackToTopHost(this);
    return host.handleSectionMove('next');
  }
  /** Scrolls to the previous configured section, if one is available. */
  previousSection(): boolean {
    const host = getBackToTopHost(this);
    return host.handleSectionMove('previous');
  }
  /** Marks the component as part of a host-driven export operation. */
  setExporting(exporting: boolean): void {
    const host = getBackToTopHost(this);
    host.exporting = exporting;
  }
  /** Returns a screen-reader-ready summary of the current scroll position. */
  get effectiveLocale(): string {
    const host = getBackToTopHost(this);
    const fixed = validLocale(host.fixedLocale);
    if (fixed) return fixed;
    return resolvedLocale(host.locale || this.getAttribute('lang'), host.localize.locale);
  }
  get direction(): 'ltr' | 'rtl' {
    const host = getBackToTopHost(this);
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    const explicit = host.bidi !== 'auto' ? host.bidi : own;
    const inherited = inheritedDirection(this);
    return resolvedDirection(
      this.effectiveLocale,
      explicit,
      inherited ?? (host.locale ? undefined : host.localize.direction),
    );
  }
  /** Registers validated messages for one language; invalid entries are returned by key. */
  setMessages(locale: string, messages: Readonly<Record<string, unknown>>): Record<string, string[]> {
    const host = getBackToTopHost(this);
    const rejected = host.messages.register(locale, messages);
    this.requestUpdate();
    return rejected;
  }
  formatMessage(key: string, values: MessageValues = {}): string {
    const host = getBackToTopHost(this);
    return host.messages.format(key, this.effectiveLocale, values);
  }
  formatMessageTemplate(values: MessageValues = {}): string {
    const host = getBackToTopHost(this);
    if (!host.messageFormat) return '';
    return intlFormatMessage(host.messageFormat, this.effectiveLocale, values);
  }
  formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
    const host = getBackToTopHost(this);
    try {
      const locale = host.numberingSystem
        ? new Intl.Locale(this.effectiveLocale, { numberingSystem: host.numberingSystem }).toString()
        : this.effectiveLocale;
      return intlFormatNumber(value, locale, { ...host.numberFormat, ...options });
    } catch {
      return String(value);
    }
  }
  formatDate(value: Date | number | string): string {
    const host = getBackToTopHost(this);
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return formatWhen(date, {
      locale: this.effectiveLocale,
      dateFormat: (host.dateFormat ?? { dateStyle: 'medium' }) as Record<string, string | number | boolean>,
      calendar: host.calendar,
      timeZone: host.timeZone,
      numberingSystem: host.numberingSystem,
      relative: false,
      now: new Date(),
    });
  }
  formatRelative(value: number, unit: Intl.RelativeTimeFormatUnit = 'day'): string {
    try {
      return intlFormatRelativeTime(value, unit, this.effectiveLocale, { numeric: 'auto' });
    } catch {
      return String(value);
    }
  }
  formatMeasure(value: number): string {
    const host = getBackToTopHost(this);
    return formatMeasure(value, {
      locale: this.effectiveLocale,
      numberFormat: (host.numberFormat ?? {}) as Record<string, string | number | boolean>,
      numberingSystem: host.numberingSystem,
      currency: host.currency,
      unit: host.unit,
      unitSystem: host.unitSystem,
      long: false,
    });
  }
  pluralCategory(value: number): Intl.LDMLPluralRule {
    return pluralCategory(value, this.effectiveLocale);
  }
  localizeDigits(value: string): string {
    const host = getBackToTopHost(this);
    if (!host.numberingSystem) return value;
    const digits = Array.from({ length: 10 }, (_, index) =>
      intlFormatNumber(index, this.effectiveLocale, {
        useGrouping: false,
        numberingSystem: host.numberingSystem,
      }),
    );
    return value.replace(/[0-9]/g, (digit) => digits[Number(digit)] ?? digit);
  }
  sortLabels(values: readonly string[]): string[] {
    const host = getBackToTopHost(this);
    try {
      return [...values].sort(new Intl.Collator(this.effectiveLocale, host.collator).compare);
    } catch {
      return [...values].sort((left, right) => left.localeCompare(right));
    }
  }
  formatLabel(value: string): string {
    const host = getBackToTopHost(this);
    const shortened = host.abbreviate
      ? abbreviateLabel(value, host.maxChars, this.effectiveLocale)
      : value;
    return host.pseudoLocale === 'off'
      ? shortened
      : pseudoText(shortened, host.pseudoLocale, false);
  }
  directionForLabel(value: string): 'ltr' | 'rtl' {
    const host = getBackToTopHost(this);
    return host.bidi === 'auto'
      ? (labelDirection(value) ?? this.direction)
      : host.bidi;
  }
  normalizeInput(value: string): string {
    return normalizeDigits(value);
  }
  localizedLineHeight(): number {
    const host = getBackToTopHost(this);
    return host.lineHeight > 0 ? host.lineHeight : (scriptLineHeight(this.effectiveLocale) ?? 1.5);
  }
  arrowMove(key: string): 'previous' | 'next' | undefined {
    return arrowMove(key, this.direction);
  }
  /** Locale metadata for host applications; changing locale keeps focus and scroll state. */
  localeChange(previous: string): { locale: string; previous: string; direction: 'ltr' | 'rtl' } {
    return { locale: this.effectiveLocale, previous, direction: this.direction };
  }
  describe(): string {
    const host = getBackToTopHost(this);
    const top = host.getCurrentPosition();
    const range = host.getMaxTop(host.tracked ?? null);
    return this.formatMessage('backToTopDescription', {
      position: this.formatNumber(top),
      percent: this.formatNumber(range > 0 ? Math.round((top / range) * 100) : 0),
    });
  }
  /** Returns a short text summary of the most recent visibility or scroll change. */
  describeChanges(): string {
    const host = getBackToTopHost(this);
    return host.changeSummary || this.formatMessage('backToTopNoRecentChanges');
  }
  /** Publishes a plain-text announcement to the component live region and host. */
  announce(message: string): void {
    const host = getBackToTopHost(this);
    const text = message.trim();
    if (!text) return;
    host.announcement = text;
    host.emit('announce', { message: text });
  }
}
