import { devWarn } from '../../base/dev-warn.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { WarPivotGridTexts, csvField, dateGroupLabel, fiscalQuarterOf, fiscalYearOf, formatNumberValue, localeExportDefaults, localeWeekStart, registerLocalePack, retailPosition, weekNumber } from './pivot-i18n.js';
import type { WarPivotGridDateGrouping, WarPivotGridLocaleExport } from './pivot-i18n.js';

/** Computes resolvedLocale for WarPivotGrid. */
export function getResolvedLocale(host: PivotGridHost): string {
  return new Intl.DateTimeFormat(host.locale).resolvedOptions().locale;
}

/** Executes setLocale for WarPivotGrid. */
export function setLocale(host: PivotGridHost, locale: string | undefined): void {
  const previous = host.locale;
  if (previous === locale) return;
  host.locale = locale;
  host.emit('locale-change', { previous, next: locale });
}

/** Executes i18nTexts for WarPivotGrid. */
export function handleI18nTexts(host: PivotGridHost): WarPivotGridTexts {
  const o = host.i18n ?? {};
  host.texts.configure({
    locale: host.locale || 'en',
    ...(o.fallbackLocales ? { fallbackLocales: o.fallbackLocales } : {}),
    ...(o.localeOverrides ? { overrides: o.localeOverrides } : {}),
    ...(o.missingKeyHandler
      ? { missingKeyHandler: o.missingKeyHandler }
      : {}),
    ...(o.pseudoLocale ? { pseudo: o.pseudoLocale } : {}),
  });
  return host.texts;
}

/** Executes getLocalizedText for WarPivotGrid. */
export function getLocalizedText(host: PivotGridHost, key: string, params?: Record<string, string | number>,): string {
  return host.i18nTexts().text(key, params);
}

/** Executes getMissingKeys for WarPivotGrid. */
export function getMissingKeys(host: PivotGridHost): string[] {
  return host.texts.keys();
}

/** Executes switchLocale for WarPivotGrid. */
export async function handleSwitchLocale(host: PivotGridHost, code: string): Promise<boolean> {
  const from = host.locale;
  const go = host.emit(
    'before-locale-change',
    { from, to: code },
    { cancelable: true },
  );
  if (!go) return false;
  const loader = host.i18n?.localeLoader;
  if (loader) {
    try {
      registerLocalePack(code, await loader(code));
    } catch (error) {
      host.emit('locale-load-error', { locale: code, error: String(error) });
      return false;
    }
  }
  host.setLocale(code);
  return true;
}

/** Executes formatLocaleValue for WarPivotGrid. */
export function formatLocaleValue(host: PivotGridHost, value: number | null | undefined, measureId?: string,): string {
  const o = host.i18n;
  const opts = {
    ...(o?.numberingSystem ? { numberingSystem: o.numberingSystem } : {}),
    ...(measureId ? o?.formatOptions?.[measureId] : {}),
  };
  return formatNumberValue(value, host.locale, opts, (m) =>
    devWarn('war-pivot-grid', m, true),
  );
}

/** Executes getDateGroupLabel for WarPivotGrid. */
export function getDateGroupLabel(host: PivotGridHost, date: Date, grouping: WarPivotGridDateGrouping): string {
  const o = host.i18n;
  const cal = o?.fiscalCalendar;
  if (grouping === 'fiscalYear')
    return cal?.type === 'retail'
      ? `FY${retailPosition(date, cal).fiscalYear}`
      : `FY${fiscalYearOf(date, cal)}`;
  if (grouping === 'fiscalQuarter')
    return cal?.type === 'retail'
      ? `Q${retailPosition(date, cal).quarter}`
      : `Q${fiscalQuarterOf(date, cal)}`;
  if (grouping === 'week')
    return String(
      weekNumber(
        date,
        typeof o?.weekStart === 'number'
          ? o.weekStart
          : localeWeekStart(host.locale),
        o?.weekNumbering ?? 'locale',
      ),
    );
  return dateGroupLabel(date, grouping, host.locale, {
    ...(o?.timeZone ? { timeZone: o.timeZone } : {}),
    ...(o?.dateFormatOptions
      ? { dateFormatOptions: o.dateFormatOptions }
      : {}),
  });
}

/** Executes getLocaleExportDefaults for WarPivotGrid. */
export function getLocaleExportDefaults(host: PivotGridHost): WarPivotGridLocaleExport {
  return localeExportDefaults(host.locale, host.i18n?.export);
}

/** Executes toLocaleCsvLine for WarPivotGrid. */
export function formatToLocaleCsvLine(host: PivotGridHost, fields: readonly string[]): string {
  const d = host.getLocaleExportDefaults().csvDelimiter;
  return fields.map((f) => csvField(f, d)).join(d);
}
