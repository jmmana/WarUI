import { isRtlLocale } from './pivot-a11.js';
import { safeLocale } from './pivot-i18n-texts.js';
import type { WarPivotGridPseudoOptions } from './pivot-i18n-pseudo.js';
import type { WarPivotGridFormatOptions } from './pivot-i18n-numbers.js';
import type { WarPivotGridFiscalCalendar } from './pivot-i18n-fiscal.js';
import type { WarPivotGridCollatorOptions } from './pivot-i18n-collation.js';
import type { WarPivotGridLocalePack } from './pivot-i18n-locale-pack.js';

/* ------------------------------ export ------------------------------ */

export interface WarPivotGridLocaleExport {
  csvDelimiter: string;
  includeBom: boolean;
  sheetDirection: 'ltr' | 'rtl';
  decimal: string;
}


export function localeExportDefaults(
  locale: string | undefined,
  o: Partial<WarPivotGridLocaleExport> = {},
): WarPivotGridLocaleExport {
  const decimal =
    new Intl.NumberFormat(safeLocale(locale ?? 'en'))
      .formatToParts(1.5)
      .find((p) => p.type === 'decimal')?.value ?? '.';
  return {
    decimal,
    csvDelimiter: o.csvDelimiter ?? (decimal === ',' ? ';' : ','),
    includeBom: o.includeBom ?? false,
    sheetDirection: o.sheetDirection ?? (isRtlLocale(locale) ? 'rtl' : 'ltr'),
  };
}


/** Quotes one CSV field for the chosen delimiter. */
export function csvField(v: string, delimiter: string): string {
  return v.includes(delimiter) || /["\n\r]/.test(v)
    ? `"${v.replace(/"/g, '""')}"`
    : v;
}


export interface WarPivotGridI18nOptions {
  localeOverrides?: Partial<Record<string, string>>;
  fallbackLocales?: readonly string[];
  missingKeyHandler?: (key: string, locale: string) => string | undefined;
  pseudoLocale?: WarPivotGridPseudoOptions;
  /** Format options per measure id. */
  formatOptions?: Record<string, WarPivotGridFormatOptions>;
  numberingSystem?: string;
  weekStart?: number | 'locale';
  weekNumbering?: 'iso' | 'us' | 'locale';
  fiscalCalendar?: WarPivotGridFiscalCalendar;
  timeZone?: string;
  dateFormatOptions?: Intl.DateTimeFormatOptions;
  collator?: WarPivotGridCollatorOptions;
  bidiIsolation?: boolean;
  searchSensitivity?: Intl.CollatorOptions['sensitivity'];
  searchLocale?: string;
  matchMode?: 'contains' | 'startsWith';
  /** Loads a pack from a bundled module or a local asset; never a telemetry call. */
  localeLoader?: (code: string) => Promise<Partial<WarPivotGridLocalePack>>;
  export?: Partial<WarPivotGridLocaleExport>;
}
