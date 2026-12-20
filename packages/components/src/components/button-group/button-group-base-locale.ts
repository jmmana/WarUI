import { getEmptyContent, setEmptyContent, getOwnLocale, getEffectiveLocale, getResolvedDirection, getWeekStart, getFormattedSelected, getTRaw, getT, handleFormatMessage, getMessageFormat, getPluralRules, formatNumber, formatDate, formatQuantity, handleSortByLocale } from './button-group-locale-formatting.js';
import { getButtonGroupHost } from './button-group-host.js';
import { type MessageValues } from '@warlockcode/warui-core';
import { ButtonGroupInternalStateBase } from './button-group-base-internal-state.js';

/** Holds the locale, message, number, date and sorting formatting of the button group. */
export class ButtonGroupLocaleBase extends ButtonGroupInternalStateBase {
  /** @private */
  get emptyContent(): string {
    return getEmptyContent(getButtonGroupHost(this));
  }

  set emptyContent(value: string) {
    setEmptyContent(getButtonGroupHost(this), value);
  }

  protected get ownLocale(): string | undefined {
    return getOwnLocale(getButtonGroupHost(this));
  }

  /** The active BCP 47 locale (`fixedLocale`, else `locale`, else host/document `lang`). */
  get effectiveLocale(): string {
    return getEffectiveLocale(getButtonGroupHost(this));
  }

  /** Active writing direction (`dir` attribute, `dir="auto"`, `locale`, or inherited). */
  get resolvedDirection(): 'ltr' | 'rtl' {
    return getResolvedDirection(getButtonGroupHost(this));
  }

  /** First day of the week (`0` = Sunday, `1` = Monday, `6` = Saturday) for the active locale. */
  get weekStart(): number {
    return getWeekStart(getButtonGroupHost(this));
  }

  /** Selected values formatted with the active locale, date, currency or unit settings. */
  get formattedSelected(): string[] {
    return getFormattedSelected(getButtonGroupHost(this));
  }

  /** Formats a catalog message key without pseudo-locale transformation. */
  protected tRaw(key: string, values?: MessageValues): string {
    return getTRaw(getButtonGroupHost(this), key, values);
  }

  /** Formats a catalog message key with optional pseudo-locale expansion. */
  protected t(key: string, values?: MessageValues): string {
    return getT(getButtonGroupHost(this), key, values);
  }

  /** Formats a built-in or overridden message key in the active locale. */
  formatMessage(key: string, values?: Record<string, string | number>): string {
    return handleFormatMessage(getButtonGroupHost(this), key, values);
  }

  /** Formats a catalog key or an explicit ICU/plural template with validation. */
  messageFormat(
    templateOrKey: string | Record<string, unknown>,
    values: Record<string, string | number> = {},
  ): string {
    return getMessageFormat(getButtonGroupHost(this), templateOrKey, values);
  }

  /** Returns the CLDR plural category for `count` in the active locale. */
  pluralRules(
    count: number,
    options?: Intl.PluralRulesOptions,
  ): Intl.LDMLPluralRule {
    return getPluralRules(getButtonGroupHost(this), count, options);
  }

  /** Formats a numeric value using the group's `locale`, `numberFormat`, and `numberingSystem`. */
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return formatNumber(getButtonGroupHost(this), value, options);
  }

  /** Formats a date or timestamp using the group's `locale`, `dateFormat`, `calendar`, and `timeZone`. */
  formatDate(
    value: Date | number | string | undefined,
    options?: Intl.DateTimeFormatOptions,
  ): string | undefined {
    return formatDate(getButtonGroupHost(this), value, options);
  }

  /** Formats a numeric quantity as currency, measurement unit, or locale number. */
  formatQuantity(
    amount: number,
    overrides?: {
      currency?: string;
      unit?: string;
      unitSystem?: 'metric' | 'imperial';
      unitDisplay?: 'short' | 'long' | 'narrow';
      numberFormat?: Intl.NumberFormatOptions;
    },
  ): string {
    return formatQuantity(getButtonGroupHost(this), amount, overrides);
  }

  /** Sorts `war-button` children in DOM order using `Intl.Collator` for `locale`. */
  sortByLocale(locale?: string, options?: Intl.CollatorOptions): HTMLElement[] {
    return handleSortByLocale(getButtonGroupHost(this), locale, options);
  }
}
