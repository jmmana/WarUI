import type { CopyButtonHost } from './copy-button-host.js';
import {
  formatCopyCount,
  type WarCopyLocaleChangeDetail,
  resolveCopyLocale,
  detectCopyDirection,
  formatCopyDate,
  parseNormalizedNumber,
  formatCopyQuantity,
  formatCopyNumber,
  sortCopyItemsByLocale,
  createCopyCollator,
  toCopyPseudoLocale,
} from './copy-i18n.js';
import { copyButtonMessages } from './copy-button-constants.js';
import {
  validateMessage,
  type MessageValues,
  type Message,
  formatMessage,
} from '@warlockcode/warui-core/i18n/catalog';
import { resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { getErrorMessage } from './copy-outcome.js';

/** Executes formatCountDisplay for WarCopyButton. */
export function formatCountDisplay(
  host: CopyButtonHost,
  value: number,
): string {
  return formatCopyCount(value, 999, {
    locale: host.effectiveLocale,
    numberingSystem: host.numberingSystem,
    numberFormat: host.numberFormat,
  });
}
/** Updates the visible feedback after a locale change. */
export function updateLocalizedFeedback(host: CopyButtonHost): void {
  if (host.current === 'success' && !host.successMessage.trim()) {
    host.tip = computeSuccessTip(host);
  } else if (host.current === 'error' && host.error) {
    host.tip = getErrorMessage(host, host.error);
  }
}
/** Executes computeSuccessTip for WarCopyButton. */
export function computeSuccessTip(host: CopyButtonHost): string {
  if (host.successMessage.trim()) return host.successMessage.trim();
  if ((host.currency || host.unit) && host.formattedValue)
    return host.t('copyButtonCopiedValue', { value: host.formattedValue });
  if (host.date && host.formattedDate)
    return host.t('copyButtonCopiedAt', { date: host.formattedDate });
  return host.t('copied');
}
/** Executes syncLocale for WarCopyButton. */
export function syncLocale(host: CopyButtonHost): void {
  const locale = host.effectiveLocale;
  const direction = host.resolvedDirection;
  if (locale !== host.loadedForLocale) {
    host.loadedForLocale = locale;
    void copyButtonMessages.load(locale).then(
      () => {
        if (host.isConnected && host.loadedForLocale === locale) {
          updateLocalizedFeedback(host);
          host.requestUpdate();
        }
      },
      () => {
        /* English catalog stays available */
      },
    );
  }
  const key = `${locale}|${direction}`;
  const previous = host.lastLocaleKey;
  host.lastLocaleKey = key;
  if (previous !== undefined && previous !== key) {
    updateLocalizedFeedback(host);
    host.emit<WarCopyLocaleChangeDetail>('copy-button-locale-change', {
      locale,
      direction,
    });
    host.say(host.t('copyButtonLocaleChanged', { language: locale }));
  }
}
/** Executes setMessages for WarCopyButton. */
export function setMessages(
  host: CopyButtonHost,
  catalog: Readonly<Record<string, unknown>>,
): Record<string, string[]> {
  const accepted: Record<string, unknown> = { ...host.messages };
  const rejected: Record<string, string[]> = {};
  for (const [key, entry] of Object.entries(catalog)) {
    const issues = validateMessage(entry);
    if (issues.length) rejected[key] = issues;
    else accepted[key] = entry;
  }
  host.messages = accepted;
  updateLocalizedFeedback(host);
  return rejected;
}
/** Computes effectiveLocale for WarCopyButton. */
export function getEffectiveLocale(host: CopyButtonHost): string {
  return resolveCopyLocale(host.locale) ?? host.i18n.locale;
}
/** Computes resolvedDirection for WarCopyButton. */
export function getResolvedDirection(host: CopyButtonHost): 'ltr' | 'rtl' {
  const explicit = host.getAttribute('dir')?.trim().toLowerCase();
  if (explicit === 'ltr' || explicit === 'rtl') return explicit;
  if (explicit === 'auto') {
    const detected = detectCopyDirection(
      host.label || host.textContent || host.value || '',
    );
    if (detected) return detected;
  }
  const own = resolveCopyLocale(host.locale);
  if (own) return resolveDirection(own);
  const inherited = host.parentElement
    ?.closest('[dir]')
    ?.getAttribute('dir')
    ?.trim()
    .toLowerCase();
  if (inherited === 'ltr' || inherited === 'rtl') return inherited;
  return host.direction === 'rtl' ? 'rtl' : host.i18n.direction;
}
/** Computes isolate for WarCopyButton. */
export function getIsolate(host: CopyButtonHost): boolean {
  return host.bidi === 'isolate';
}
/** Updates isolate on WarCopyButton. */
export function setIsolate(host: CopyButtonHost, value: boolean): void {
  host.bidi = value ? 'isolate' : 'none';
}
/** Computes formattedDate for WarCopyButton. */
export function getFormattedDate(host: CopyButtonHost): string | undefined {
  return formatCopyDate(host.date, {
    locale: host.effectiveLocale,
    dateFormat: host.dateFormat,
    calendar: host.calendar,
    timeZone: host.timeZone,
    numberingSystem: host.numberingSystem,
  });
}
/** Computes formattedValue for WarCopyButton. */
export function getFormattedValue(host: CopyButtonHost): string {
  if (
    host.currency ||
    host.unit ||
    host.numberFormat ||
    (host.numberingSystem && host.numericValue !== undefined)
  ) {
    const num =
      host.numericValue !== undefined
        ? host.numericValue
        : parseNormalizedNumber(host.value);
    if (num !== undefined) {
      if (host.currency || host.unit) {
        return formatCopyQuantity(num, {
          locale: host.effectiveLocale,
          currency: host.currency,
          unit: host.unit,
          unitSystem: host.unitSystem,
          numberingSystem: host.numberingSystem,
          numberFormat: host.numberFormat,
        });
      }
      return formatCopyNumber(num, {
        locale: host.effectiveLocale,
        numberingSystem: host.numberingSystem,
        numberFormat: host.numberFormat,
      });
    }
  }
  if (host.date) return host.formattedDate ?? '';
  return host.value;
}
/** Executes sortItems for WarCopyButton. */
export function getSortItems<T>(
  host: CopyButtonHost,
  items: readonly T[],
  getText: (item: T) => string = (item) => String(item),
): T[] {
  return sortCopyItemsByLocale(
    items,
    getText,
    host.effectiveLocale,
    host.collator,
  );
}
/** Executes getCollator for WarCopyButton. */
export function getCollator(
  host: CopyButtonHost,
  options?: Intl.CollatorOptions,
): Intl.Collator {
  return createCopyCollator(host.effectiveLocale, options ?? host.collator);
}
/** Executes t for WarCopyButton. */
export function getT(
  host: CopyButtonHost,
  key: string,
  values?: MessageValues,
): string {
  const custom =
    host.messages && Object.hasOwn(host.messages, key)
      ? host.messages[key]
      : undefined;
  const validCustom =
    custom !== undefined && validateMessage(custom).length === 0
      ? (custom as Message)
      : undefined;
  const raw =
    validCustom !== undefined
      ? formatMessage(validCustom, host.effectiveLocale, values)
      : copyButtonMessages.format(key, host.effectiveLocale, values);
  return host.pseudoLocale ? toCopyPseudoLocale(raw) : raw;
}
