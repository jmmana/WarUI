import type { ButtonGroupHost } from './button-group-host.js';
import {
  validBcp47,
  weekStartForLocale,
  normalizeNumericInput,
  toPseudoLocale,
  formatValidatedMessage,
  pluralCategoryFor,
  formatButtonGroupNumber,
  formatButtonGroupDate,
  formatButtonGroupQuantity,
  sortByLocale,
} from './button-group-i18n.js';
import {
  detectDirection,
  resolveDirection,
} from '@warlockcode/warui-core/i18n/locale';
import { sameValue, serialize } from './group-selection.js';
import { type MessageValues, formatMessage } from '@warlockcode/warui-core/i18n/catalog';
import { buttonGroupMessages } from './button-group-constants.js';
import { formatButtonContent } from './button-group-button-content.js';
import { getVisibleButtons } from './button-group-layout-state.js';
import { buttonValue, getSelectables } from './button-group-value-queries.js';

/** Computes getEmptyContent for WarButtonGroup. */
export function getEmptyContent(host: ButtonGroupHost): string {
  return host.emptyMessage;
}
/** Updates emptyContent on WarButtonGroup. */
export function setEmptyContent(host: ButtonGroupHost, value: string): void {
  host.emptyMessage = value;
}
/** Executes setMessages for WarButtonGroup. */
export function setMessages(
  host: ButtonGroupHost,
  catalog: Readonly<Record<string, unknown>>,
): void {
  host.messages = { ...host.messages, ...catalog };
}
/** Computes getOwnLocale for WarButtonGroup. */
export function getOwnLocale(host: ButtonGroupHost): string | undefined {
  return validBcp47(host.locale);
}
/** Computes getEffectiveLocale for WarButtonGroup. */
export function getEffectiveLocale(host: ButtonGroupHost): string {
  return (
    host.fixedLocale?.trim() || getOwnLocale(host) || host.localize.locale || 'en'
  );
}
/** Computes getResolvedDirection for WarButtonGroup. */
export function getResolvedDirection(host: ButtonGroupHost): 'ltr' | 'rtl' {
  const explicit = host.getAttribute('dir')?.trim().toLowerCase();
  if (explicit === 'ltr' || explicit === 'rtl') return explicit;
  if (explicit === 'auto') {
    const sample =
      host.label ||
      getVisibleButtons(host)
        .map((button) => host.text(button))
        .find(Boolean) ||
      '';
    const detected = detectDirection(sample);
    if (detected) return detected;
  }
  const own = getOwnLocale(host);
  return own ? resolveDirection(own) : host.direction;
}
/** Computes getWeekStart for WarButtonGroup. */
export function getWeekStart(host: ButtonGroupHost): number {
  return weekStartForLocale(host.effectiveLocale);
}
/** Computes getFormattedSelected for WarButtonGroup. */
export function getFormattedSelected(host: ButtonGroupHost): string[] {
  if (host.mode === 'action') return [];
  const picked = host.current();
  return picked.map((value) => {
    const button = getSelectables(host)
      .find((item) => sameValue(buttonValue(host, item), value));
    if (button) {
      const formatted = formatButtonContent(host, button);
      if (formatted !== undefined) return formatted;
    }
    if (typeof value === 'number') {
      return host.formatQuantity(value);
    }
    if (value instanceof Date) {
      return host.formatDate(value) ?? '';
    }
    if (typeof value === 'string') {
      const parsed = normalizeNumericInput(value);
      if (
        parsed !== undefined &&
        (host.currency ||
          host.unit ||
          host.numberFormat ||
          host.numberingSystem)
      ) {
        return host.formatQuantity(parsed);
      }
      if (host.calendar || host.dateFormat) {
        const d = host.formatDate(value);
        if (d !== undefined) return d;
      }
    }
    return serialize(value);
  });
}
/** Executes getTRaw for WarButtonGroup. */
export function getTRaw(
  host: ButtonGroupHost,
  key: string,
  values?: MessageValues,
): string {
  const own = Object.hasOwn(host.catalog, key) ? host.catalog[key] : undefined;
  return own === undefined
    ? buttonGroupMessages.format(key, host.effectiveLocale, values)
    : formatMessage(own, host.effectiveLocale, values);
}
/** Executes getT for WarButtonGroup. */
export function getT(
  host: ButtonGroupHost,
  key: string,
  values?: MessageValues,
): string {
  const raw = getTRaw(host, key, values);
  return host.pseudoLocale ? toPseudoLocale(raw) : raw;
}
/** Executes formatMessage for WarButtonGroup. */
export function handleFormatMessage(
  host: ButtonGroupHost,
  key: string,
  values?: Record<string, string | number>,
): string {
  return getT(host, key, values);
}
/** Executes getMessageFormat for WarButtonGroup. */
export function getMessageFormat(
  host: ButtonGroupHost,
  templateOrKey: string | Record<string, unknown>,
  values: Record<string, string | number> = {},
): string {
  if (typeof templateOrKey === 'string') {
    if (
      Object.hasOwn(host.catalog, templateOrKey) ||
      buttonGroupMessages.has(templateOrKey, host.effectiveLocale) ||
      buttonGroupMessages.has(templateOrKey, 'en')
    ) {
      return getT(host, templateOrKey, values);
    }
    const out = formatValidatedMessage(
      templateOrKey,
      host.effectiveLocale,
      values,
    );
    return host.pseudoLocale ? toPseudoLocale(out) : out;
  }
  const out = formatValidatedMessage(
    templateOrKey,
    host.effectiveLocale,
    values,
  );
  return host.pseudoLocale ? toPseudoLocale(out) : out;
}
/** Executes getPluralRules for WarButtonGroup. */
export function getPluralRules(
  host: ButtonGroupHost,
  count: number,
  options?: Intl.PluralRulesOptions,
): Intl.LDMLPluralRule {
  return pluralCategoryFor(count, host.effectiveLocale, options);
}
/** Executes formatNumber for WarButtonGroup. */
export function formatNumber(
  host: ButtonGroupHost,
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  return formatButtonGroupNumber(value, {
    locale: host.effectiveLocale,
    numberFormat: options ?? host.numberFormat,
    numberingSystem: host.numberingSystem,
  });
}
/** Executes formatDate for WarButtonGroup. */
export function formatDate(
  host: ButtonGroupHost,
  value: Date | number | string | undefined,
  options?: Intl.DateTimeFormatOptions,
): string | undefined {
  return formatButtonGroupDate(value, {
    locale: host.effectiveLocale,
    dateFormat: options ?? host.dateFormat,
    calendar: host.calendar,
    timeZone: host.timeZone,
    numberingSystem: host.numberingSystem,
  });
}
/** Executes formatQuantity for WarButtonGroup. */
export function formatQuantity(
  host: ButtonGroupHost,
  amount: number,
  overrides?: {
    currency?: string;
    unit?: string;
    unitSystem?: 'metric' | 'imperial';
    unitDisplay?: 'short' | 'long' | 'narrow';
    numberFormat?: Intl.NumberFormatOptions;
  },
): string {
  return formatButtonGroupQuantity(amount, {
    locale: host.effectiveLocale,
    currency: overrides?.currency ?? host.currency,
    unit: overrides?.unit ?? host.unit,
    unitSystem: overrides?.unitSystem ?? host.unitSystem,
    unitDisplay: overrides?.unitDisplay,
    numberingSystem: host.numberingSystem,
    numberFormat: overrides?.numberFormat ?? host.numberFormat,
  });
}
/** Executes sortByLocale for WarButtonGroup. */
export function handleSortByLocale(
  host: ButtonGroupHost,
  locale?: string,
  options?: Intl.CollatorOptions,
): HTMLElement[] {
  const targetLocale = validBcp47(locale) ?? host.effectiveLocale;
  const buttons = host.buttons();
  const sorted = sortByLocale(
    buttons,
    (button) => host.text(button),
    targetLocale,
    { ...host.collator, ...options },
  );
  const tail = [...host.children].filter(
    (child) => !buttons.includes(child as HTMLElement),
  );
  host.replaceChildren(...sorted, ...tail);
  host.contentVersion++;
  host.requestUpdate();
  return sorted;
}
