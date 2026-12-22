import { OUTCOME_KEYS, SPINNER_OUTCOMES } from './spinner-i18n-outcomes.js';
import type { ValueFormatter } from './spinner-shared.js';

/** Every built-in message of the spinner. */
export interface WarSpinnerStrings {
  /** Default `label` (and the default visible label). */
  loadingLabel: string;
  /** `aria-label` of a progress spinner without a label. */
  progressLabel: string;
  /** `aria-valuetext` of a percentage; `{value}` is the formatted percentage. */
  progressValueText: string;
  /** Default `completion-text`. */
  completedLabel: string;
  /** Default cancel button text. */
  cancelLabel: string;
  /** `aria-valuetext` of a segmented spinner; `{current}` and `{total}`. */
  countOfTotal: string;
  /** Step readout; `{current}` and `{total}`. */
  stepOfTotal: string;
  /** Hint shown after `show-elapsed-after-ms`. */
  slowHint: string;
  /** `aria-roledescription` of a `progressbar`. */
  progressRoleDescription: string;
  /** `aria-roledescription` of a `status`. */
  statusRoleDescription: string;
  /** Default `success-message`. */
  successLabel?: string;
  /** Default `error-message`. */
  errorLabel?: string;
  /** Default retry button text. */
  retryLabel?: string;
  /** First default escalation message. */
  patienceHint?: string;
  /** Second default escalation message. */
  delayHint?: string;
  /** Stage readout; `{label}`, `{current}` and `{total}`. */
  stageOfTotal?: string;
}

/** Partial override of the built-in strings; `locale` also picks the language. */
export type WarSpinnerI18n = Partial<WarSpinnerStrings> & { locale?: string };

export const STRING_KEYS = [
  'loadingLabel',
  'progressLabel',
  'progressValueText',
  'completedLabel',
  'cancelLabel',
  'countOfTotal',
  'stepOfTotal',
  'slowHint',
  'progressRoleDescription',
  'statusRoleDescription',
] as const satisfies readonly (keyof WarSpinnerStrings)[];

const en: WarSpinnerStrings = {
  loadingLabel: 'Loading',
  progressLabel: 'Progress',
  progressValueText: '{value}',
  completedLabel: 'Complete',
  cancelLabel: 'Cancel',
  countOfTotal: '{current} of {total}',
  stepOfTotal: 'Step {current} of {total}',
  slowHint: 'Taking longer than usual…',
  progressRoleDescription: 'progress',
  statusRoleDescription: 'status',
};

/** Built-in dictionaries by base language. */
export const SPINNER_DICTIONARIES: Readonly<Record<string, WarSpinnerStrings>> = {
  en,
  es: {
    loadingLabel: 'Cargando',
    progressLabel: 'Progreso',
    progressValueText: '{value} completado',
    completedLabel: 'Completado',
    cancelLabel: 'Cancelar',
    countOfTotal: '{current} de {total}',
    stepOfTotal: 'Paso {current} de {total}',
    slowHint: 'Está tardando más de lo habitual…',
    progressRoleDescription: 'progreso',
    statusRoleDescription: 'estado',
  },
  fr: {
    loadingLabel: 'Chargement',
    progressLabel: 'Progression',
    progressValueText: '{value} terminé',
    completedLabel: 'Terminé',
    cancelLabel: 'Annuler',
    countOfTotal: '{current} sur {total}',
    stepOfTotal: 'Étape {current} sur {total}',
    slowHint: 'Cela prend plus de temps que d’habitude…',
    progressRoleDescription: 'progression',
    statusRoleDescription: 'état',
  },
  de: {
    loadingLabel: 'Wird geladen',
    progressLabel: 'Fortschritt',
    progressValueText: '{value} abgeschlossen',
    completedLabel: 'Abgeschlossen',
    cancelLabel: 'Abbrechen',
    countOfTotal: '{current} von {total}',
    stepOfTotal: 'Schritt {current} von {total}',
    slowHint: 'Das dauert länger als gewöhnlich…',
    progressRoleDescription: 'Fortschritt',
    statusRoleDescription: 'Status',
  },
  ar: {
    loadingLabel: 'جارٍ التحميل',
    progressLabel: 'التقدم',
    progressValueText: '{value} مكتمل',
    completedLabel: 'اكتمل',
    cancelLabel: 'إلغاء',
    countOfTotal: '{current} من {total}',
    stepOfTotal: 'الخطوة {current} من {total}',
    slowHint: 'يستغرق الأمر وقتًا أطول من المعتاد…',
    progressRoleDescription: 'التقدم',
    statusRoleDescription: 'الحالة',
  },
  ja: {
    loadingLabel: '読み込み中',
    progressLabel: '進捗',
    progressValueText: '{value} 完了',
    completedLabel: '完了',
    cancelLabel: 'キャンセル',
    countOfTotal: '{total} 件中 {current} 件',
    stepOfTotal: 'ステップ {current} / {total}',
    slowHint: '通常より時間がかかっています…',
    progressRoleDescription: '進捗',
    statusRoleDescription: 'ステータス',
  },
};

/** Base language of a tag: `es-MX` and `es_MX` give `es`. */
export function baseLanguage(locale: string): string {
  return (locale.split(/[-_]/)[0] ?? '').toLowerCase();
}

/** Keeps only the known keys that hold a non-empty string. */
function getCleanOverrides(
  source: Readonly<Record<string, unknown>> | undefined,
): Partial<WarSpinnerStrings> {
  const clean: Partial<WarSpinnerStrings> = {};
  if (typeof source !== 'object' || source === null) return clean;
  for (const key of [...STRING_KEYS, ...OUTCOME_KEYS]) {
    const value = source[key];
    if (typeof value === 'string' && value.trim() !== '') clean[key] = value;
  }
  return clean;
}

/** True when an override (not a built-in) supplies `key`. */
export function hasOverride(
  key: keyof WarSpinnerStrings,
  ...overrides: readonly (Readonly<Record<string, unknown>> | undefined)[]
): boolean {
  return overrides.some((source) => getCleanOverrides(source)[key] !== undefined);
}

/**
 * Strings for `locale`: English, then the dictionary of the base language
 * (`es-MX` uses `es`), then each override in order. Overrides are per key, so a
 * partial object never drops the other strings.
 */
export function resolveStrings(
  locale: string,
  ...overrides: readonly (Readonly<Record<string, unknown>> | undefined)[]
): Required<WarSpinnerStrings> {
  const base = SPINNER_DICTIONARIES[baseLanguage(locale)];
  return Object.assign(
    {},
    en,
    SPINNER_OUTCOMES.en,
    base,
    SPINNER_OUTCOMES[baseLanguage(locale)],
    ...overrides.map((source) => getCleanOverrides(source)),
  ) as Required<WarSpinnerStrings>;
}

/** Replaces `{name}` placeholders; unknown placeholders stay as they are. */
export function interpolate(
  template: string,
  values: Readonly<Record<string, string>>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(values, name) ? (values[name] ?? match) : match,
  );
}

const NUMBERING_SYSTEM = /^[a-z0-9]{3,8}$/i;
const cache = new Map<string, Intl.NumberFormat>();

function build(
  locale: string,
  numberingSystem: string | undefined,
  base: Intl.NumberFormatOptions,
  extra: Intl.NumberFormatOptions | undefined,
): Intl.NumberFormat {
  const system =
    numberingSystem && NUMBERING_SYSTEM.test(numberingSystem)
      ? numberingSystem.toLowerCase()
      : undefined;
  const attempt = (
    options: Intl.NumberFormatOptions,
    tag: string,
  ): Intl.NumberFormat => {
    if (system === undefined) return new Intl.NumberFormat(tag, options);
    const format = new Intl.NumberFormat(tag, {
      ...options,
      numberingSystem: system,
    });
    // An unsupported system resolves to something else: use Latin digits.
    return format.resolvedOptions().numberingSystem === system
      ? format
      : new Intl.NumberFormat(tag, { ...options, numberingSystem: 'latn' });
  };
  const withoutStyle: Intl.NumberFormatOptions = { ...extra };
  delete withoutStyle.style;
  delete (withoutStyle as { numberingSystem?: string }).numberingSystem;
  for (const options of [{ ...base, ...withoutStyle }, base]) {
    try {
      return attempt(options, locale);
    } catch {
      // Invalid option values fall back to the plain options, then to English.
    }
  }
  return new Intl.NumberFormat('en', base);
}

function cached(
  kind: string,
  locale: string,
  numberingSystem: string | undefined,
  base: Intl.NumberFormatOptions,
  extra: Intl.NumberFormatOptions | undefined,
): Intl.NumberFormat {
  let key: string;
  try {
    key = JSON.stringify([kind, locale, numberingSystem, extra]);
  } catch {
    return build(locale, numberingSystem, base, undefined);
  }
  let format = cache.get(key);
  if (!format) {
    format = build(locale, numberingSystem, base, extra);
    if (cache.size > 200) cache.clear();
    cache.set(key, format);
  }
  return format;
}

/**
 * Number and percentage formatters of `Intl.NumberFormat(locale, formatOptions)`.
 * An unknown locale, an unsupported numbering system and invalid options fall
 * back instead of throwing. Plain numbers keep up to two decimals and no
 * grouping unless `formatOptions` says otherwise.
 */
export function createFormatter(
  locale: string,
  numberingSystem?: string,
  formatOptions?: Intl.NumberFormatOptions,
): ValueFormatter {
  const options =
    typeof formatOptions === 'object' && formatOptions !== null
      ? formatOptions
      : undefined;
  const number = cached(
    'number',
    locale,
    numberingSystem,
    { maximumFractionDigits: 2, useGrouping: false },
    options,
  );
  const percent = cached(
    'percent',
    locale,
    numberingSystem,
    { style: 'percent', maximumFractionDigits: 0 },
    options,
  );
  return {
    number: (value) => number.format(Number.isFinite(value) ? value : 0),
    percent: (fraction) =>
      percent.format(Number.isFinite(fraction) ? fraction : 0),
  };
}
