import { localeWeekInfo, type LocaleWeekInfo } from '@warlockcode/warui-core/datetime/week-info';

import type { DateTimePickerHost } from './date-time-picker-host.js';

import { fallbackChain, registry, safeLocale, toDigits, translate } from './strings.js';

import { loadRtlTexts } from './strings-rtl-loader.js';

import { handleWarnOnce } from './date-time-picker-validation.js';

/** Computes formatLocale for WarDateTimePicker. */
export function getFormatLocale(host: DateTimePickerHost): string | undefined {
  if (host.locale === undefined) return undefined;
  return safeLocale(host.locale === 'auto' ? host.i18n.locale : host.locale);
}

/** Computes textLocale for WarDateTimePicker. */
export function getTextLocale(host: DateTimePickerHost): string {
  return host.uiLocale ?? getFormatLocale(host) ?? host.i18n.locale;
}

/** The `lang` of dates written in another language than the labels around them. */
export function getContentLang(host: DateTimePickerHost): string | undefined {
  const locale = getFormatLocale(host);
  if (!locale || !host.uiLocale) return undefined;
  return locale.split('-')[0] === host.uiLocale.split('-')[0] ? undefined : locale;
}

/** Computes translated for WarDateTimePicker. */
export function getTranslated(host: DateTimePickerHost): boolean {
  return !!(host.localizedUi || host.uiLocale || host.messages);
}

/** Executes text for WarDateTimePicker. */
export function handleText(host: DateTimePickerHost, key: string, values: Record<string, string | number> = {}): string {
  return translate(key, getTextLocale(host), values, {
    overrides: host.messages,
    packs: host.packs,
    fallback: host.fallbackLocale,
    onMissing: (missing, locale) => {
      const id = `${locale}:${missing}`;
      if (host.missingReported.has(id)) return;
      host.missingReported.add(id);
      host.emit('missing-translation', { key: missing, locale });
    },
  });
}

/** Tells whether the app, not the built-in catalog, words this key. */
export function hasAppText(host: DateTimePickerHost, key: string): boolean {
  if (host.messages?.[key] !== undefined) return true;
  return fallbackChain(getTextLocale(host), host.fallbackLocale).some(
    (name) => (host.packs.get(name)?.[key] ?? registry.get(name)?.[key]) !== undefined,
  );
}

/** Executes ui for WarDateTimePicker. */
export function handleUi(host: DateTimePickerHost, key: string, fallback: string, values: Record<string, string | number> = {},): string {
  return getTranslated(host) ? host.text(key, values) : fallback;
}

/** Executes loadPack for WarDateTimePicker. */
export function loadPack(host: DateTimePickerHost): void {
  const load = host.loadMessages;
  const locale = getTextLocale(host);
  if (getTranslated(host)) loadRtlTexts(locale, () => host.requestUpdate());
  if (!load || host.packRequested.has(locale)) return;
  host.packRequested.add(locale);
  void load(locale).then(
    (pack) => {
      host.packs.set(locale, pack);
      host.requestUpdate();
      host.emit('messages-loaded', { locale });
    },
    () => host.packRequested.delete(locale),
  );
}

/** Executes digits for WarDateTimePicker. */
export function handleDigits(host: DateTimePickerHost, text: string): string {
  return toDigits(text, getNumberingSystem(host));
}

/** The numbering system in use: `locale` asks the locale for its own. */
export function getNumberingSystem(host: DateTimePickerHost): string | undefined {
  if (host.numberingSystem !== 'locale') return host.numberingSystem;
  return new Intl.NumberFormat(safeLocale(getFormatLocale(host) ?? 'en')).resolvedOptions().numberingSystem;
}

/** Computes firstDayOfWeekValid for WarDateTimePicker. */
export function getFirstDayOfWeekValid(host: DateTimePickerHost): boolean {
  const v = host.firstDayOfWeek;
  if (v === undefined || v === null || v === 'locale') return false;
  if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 6) return true;
  handleWarnOnce(host, 'firstDayOfWeek', `war-date-time-picker: firstDayOfWeek must be an integer 0-6, got ${String(v)}; the locale default is used`);
  return false;
}

/** Executes localeWeek for WarDateTimePicker. */
export function handleLocaleWeek(host: DateTimePickerHost): LocaleWeekInfo | undefined {
  const locale = getFormatLocale(host);
  if (!locale) return undefined;
  const provided = host.weekInfoProvider?.(locale);
  if (provided)
    return {
      firstDay: provided.firstDay % 7,
      minimalDays: provided.minimalDays ?? 1,
    };
  return localeWeekInfo(locale);
}

/** Executes resolvedFirstDay for WarDateTimePicker. */
export function handleResolvedFirstDay(host: DateTimePickerHost): number | undefined {
  if (getFirstDayOfWeekValid(host)) return host.firstDayOfWeek as number;
  if (host.firstDayOfWeek === 'locale') return handleLocaleWeek(host)?.firstDay;
  if (host.weekStartsOn !== undefined) return host.weekStartsOn;
  return host.weekNumbering === 'custom'
    ? handleLocaleWeek(host)?.firstDay
    : undefined;
}

/** Executes meridiemLabelsValid for WarDateTimePicker. */
export function handleMeridiemLabelsValid(host: DateTimePickerHost): boolean {
  const labels = host.dayPeriodLabels ?? host.meridiemLabels;
  if (!labels) return false;
  if (labels.am.trim() === '' || labels.am === labels.pm) {
    handleWarnOnce(host, 'meridiem-labels', 'WarDateTimePicker: meridiemLabels must have different, non-empty am and pm text; using the locale labels.');
    return false;
  }
  return true;
}
