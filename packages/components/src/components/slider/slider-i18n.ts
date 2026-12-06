import {
  formatMessage,
  formatNumber,
  resolveLocale,
  validateMessage,
  type Message,
  type MessageCatalog,
  type MessageValues,
} from '@warlockcode/warui-core';

export type WarSliderMessage = Message;
export type WarSliderPluralRules =
  | Intl.PluralRulesOptions
  | ((count: number, locale: string) => string)
  | null;
export type WarSliderUnitSystem = 'auto' | 'metric' | 'imperial' | 'us' | 'uk';
export type WarSliderBidiMode = 'auto' | 'isolate' | 'plaintext' | 'off';
export type WarSliderPseudoLocale =
  | boolean
  | 'expand'
  | 'rtl'
  | 'accent'
  | 'bidi'
  | null;
export type WarSliderWritingMode =
  | 'horizontal-tb'
  | 'vertical-rl'
  | 'vertical-lr'
  | 'sideways-rl'
  | 'sideways-lr';
export type WarSliderCollator =
  | boolean
  | 'asc'
  | 'desc'
  | Intl.CollatorOptions
  | null;
export type WarSliderNumberFormat =
  | Intl.NumberFormatOptions
  | 'standard'
  | 'compact'
  | 'scientific'
  | 'engineering'
  | null;
export type WarSliderDateFormat =
  | 'short'
  | 'medium'
  | 'long'
  | 'full'
  | 'relative'
  | Intl.DateTimeFormatOptions
  | null;

export interface WarSliderLocaleInfo {
  locale: string;
  direction: 'ltr' | 'rtl';
  calendar: string;
  numberingSystem: string;
  unitSystem: Exclude<WarSliderUnitSystem, 'auto'>;
  weekStart: number;
}

export interface WarSliderUnitConversion {
  value: number;
  unit: string;
  converted: boolean;
  originalUnit: string;
}

const BUILTIN_FR: MessageCatalog = {
  sliderField: 'Curseur',
  sliderReset: 'Réinitialisé à {value}',
  sliderInvalidInput: 'Saisissez une valeur valide.',
  sliderDisabled: 'Désactivé',
  sliderReadOnly: 'Lecture seule',
  sliderDecrease: 'Diminuer',
  sliderIncrease: 'Augmenter',
  sliderEmpty: 'Aucune valeur sélectionnée',
  sliderSelected: 'Sélectionné',
  sliderLoading: 'Enregistrement…',
  sliderRetry: 'Réessayer',
  sliderResetButton: 'Réinitialiser',
  sliderMute: 'Couper le son',
  sliderUnmute: 'Activer le son',
  sliderMuted: 'Muet',
  sliderLocaleChanged: 'Langue changée en {locale}',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: { '=0': 'Aucun élément', one: '# élément', other: '# éléments' },
  },
  sliderHours: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# heure', other: '# heures' },
  },
  sliderMinutes: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# minute', other: '# minutes' },
  },
  sliderSeconds: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# seconde', other: '# secondes' },
  },
  sliderHour: '1 heure',
  sliderMinute: '1 minute',
  sliderSecond: '1 seconde',
};

const BUILTIN_DE: MessageCatalog = {
  sliderField: 'Schieberegler',
  sliderReset: 'Zurückgesetzt auf {value}',
  sliderInvalidInput: 'Geben Sie einen gültigen Wert ein.',
  sliderDisabled: 'Deaktiviert',
  sliderReadOnly: 'Schreibgeschützt',
  sliderDecrease: 'Verringern',
  sliderIncrease: 'Erhöhen',
  sliderEmpty: 'Kein Wert ausgewählt',
  sliderSelected: 'Ausgewählt',
  sliderLoading: 'Speichern…',
  sliderRetry: 'Erneut versuchen',
  sliderResetButton: 'Zurücksetzen',
  sliderMute: 'Stummschalten',
  sliderUnmute: 'Ton einschalten',
  sliderMuted: 'Stumm',
  sliderLocaleChanged: 'Sprache geändert zu {locale}',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: { '=0': 'Keine Elemente', one: '# Element', other: '# Elemente' },
  },
  sliderHour: '1 Stunde',
  sliderHours: '{count} Stunden',
  sliderMinute: '1 Minute',
  sliderMinutes: '{count} Minuten',
  sliderSecond: '1 Sekunde',
  sliderSeconds: '{count} Sekunden',
};

const BUILTIN_AR: MessageCatalog = {
  sliderField: 'شريط التمرير',
  sliderReset: 'إعادة التعيين إلى {value}',
  sliderInvalidInput: 'أدخل قيمة صالحة.',
  sliderDisabled: 'معطّل',
  sliderReadOnly: 'للقراءة فقط',
  sliderDecrease: 'إنقاص',
  sliderIncrease: 'زيادة',
  sliderEmpty: 'لم يتم تحديد قيمة',
  sliderSelected: 'محدّد',
  sliderLoading: 'جارٍ الحفظ…',
  sliderRetry: 'إعادة المحاولة',
  sliderResetButton: 'إعادة تعيين',
  sliderMute: 'كتم الصوت',
  sliderUnmute: 'إلغاء كتم الصوت',
  sliderMuted: 'مكتوم',
  sliderLocaleChanged: 'تم تغيير اللغة إلى {locale}',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: {
      '=0': 'لا توجد عناصر',
      one: 'عنصر واحد',
      two: 'عنصران',
      few: '# عناصر',
      many: '# عنصراً',
      other: '# عنصر',
    },
  },
  sliderHour: 'ساعة واحدة',
  sliderHours: '{count} ساعات',
  sliderMinute: 'دقيقة واحدة',
  sliderMinutes: '{count} دقائق',
  sliderSeconds: '{count} ثوانٍ',
  sliderSecond: 'ثانية واحدة',
};

const BUILTIN_JA: MessageCatalog = {
  sliderField: 'スライダー',
  sliderReset: '{value} にリセット',
  sliderInvalidInput: '有効な値を入力してください。',
  sliderDisabled: '無効',
  sliderReadOnly: '読み取り専用',
  sliderDecrease: '減らす',
  sliderIncrease: '増やす',
  sliderEmpty: '値が選択されていません',
  sliderSelected: '選択済み',
  sliderLoading: '保存中…',
  sliderRetry: '再試行',
  sliderResetButton: 'リセット',
  sliderMute: 'ミュート',
  sliderUnmute: 'ミュート解除',
  sliderMuted: 'ミュート中',
  sliderLocaleChanged: '言語が {locale} に変更されました',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: { '=0': '項目なし', other: '# 件' },
  },
  sliderHour: '1 時間',
  sliderHours: '{count} 時間',
  sliderMinute: '1 分',
  sliderMinutes: '{count} 分',
  sliderSecond: '1 秒',
  sliderSeconds: '{count} 秒',
};

const BUILTIN_PL: MessageCatalog = {
  sliderField: 'Suwak',
  sliderReset: 'Przywrócono {value}',
  sliderInvalidInput: 'Wprowadź prawidłową wartość.',
  sliderDisabled: 'Wyłączony',
  sliderReadOnly: 'Tylko do odczytu',
  sliderDecrease: 'Zmniejsz',
  sliderIncrease: 'Zwiększ',
  sliderEmpty: 'Nie wybrano wartości',
  sliderSelected: 'Wybrano',
  sliderLoading: 'Zapisywanie…',
  sliderRetry: 'Ponów',
  sliderResetButton: 'Resetuj',
  sliderMute: 'Wycisz',
  sliderUnmute: 'Wyłącz wyciszenie',
  sliderMuted: 'Wyciszony',
  sliderLocaleChanged: 'Zmieniono język na {locale}',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: {
      '=0': 'Brak elementów',
      one: '# element',
      few: '# elementy',
      many: '# elementów',
      other: '# elementu',
    },
  },
  sliderHour: '1 godzina',
  sliderHours: '{count} godz.',
  sliderMinute: '1 minuta',
  sliderMinutes: '{count} min.',
  sliderSecond: '1 sekunda',
  sliderSeconds: '{count} sek.',
};

/** Built-in lazy locale loaders for common languages beyond en/es. */
export const SLIDER_LOCALE_LOADERS: Readonly<
  Record<string, () => Promise<MessageCatalog>>
> = {
  fr: () => Promise.resolve(BUILTIN_FR),
  de: () => Promise.resolve(BUILTIN_DE),
  ar: () => Promise.resolve(BUILTIN_AR),
  ja: () => Promise.resolve(BUILTIN_JA),
  pl: () => Promise.resolve(BUILTIN_PL),
};

/** Parses a single-level ICU `{arg, plural|select, ...}` string into a WarUI `Message`. */
export function parseIcuMessage(template: string): WarSliderMessage | null {
  const trimmed = template.trim();
  if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) {
    return null;
  }
  const inner = trimmed.slice(1, -1);
  const firstComma = inner.indexOf(',');
  if (firstComma === -1) return null;
  const secondComma = inner.indexOf(',', firstComma + 1);
  if (secondComma === -1) return null;

  const argument = inner.slice(0, firstComma).trim();
  const kind = inner.slice(firstComma + 1, secondComma).trim();
  if (!argument || (kind !== 'plural' && kind !== 'select')) {
    return null;
  }

  const body = inner.slice(secondComma + 1);
  const variants: Record<string, Message> = {};
  let i = 0;
  while (i < body.length) {
    while (i < body.length && /\s/.test(body[i]!)) i += 1;
    if (i >= body.length) break;
    const keyStart = i;
    while (i < body.length && !/\s|\{/.test(body[i]!)) i += 1;
    const key = body.slice(keyStart, i).trim();
    while (i < body.length && /\s/.test(body[i]!)) i += 1;
    if (!key || body[i] !== '{') {
      return null;
    }
    i += 1;
    const valStart = i;
    let depth = 1;
    while (i < body.length && depth > 0) {
      if (body[i] === '{') depth += 1;
      else if (body[i] === '}') depth -= 1;
      i += 1;
    }
    if (depth !== 0) return null;
    const rawVal = body.slice(valStart, i - 1);
    const nested = parseIcuMessage(rawVal);
    variants[key] = nested ?? rawVal;
  }

  if (!Object.hasOwn(variants, 'other')) {
    return null;
  }
  return {
    type: kind,
    argument,
    variants: variants as Record<string, Message> & { other: Message },
  };
}

/** Validates a message template (WarUI `Message` object or ICU plural/select string). */
export function validateSliderMessage(message: unknown): string[] {
  if (typeof message === 'string') {
    const basic = validateMessage(message);
    if (basic.length > 0) return basic;
    if (/^\s*\{[^,]+,\s*(plural|select)\s*,/i.test(message)) {
      const parsed = parseIcuMessage(message);
      if (!parsed) return ['Invalid ICU plural/select message'];
      return validateMessage(parsed);
    }
    return [];
  }
  return validateMessage(message);
}

/** Returns the LDML plural category (`zero`, `one`, `two`, `few`, `many`, `other`) for a count. */
export function getSliderPluralCategory(
  count: number,
  locale = 'en',
  options?: Intl.PluralRulesOptions | ((value: number, loc: string) => string) | null,
): string {
  const resolved = resolveLocale(locale);
  if (typeof options === 'function') {
    try {
      return options(count, resolved) || 'other';
    } catch {
      return 'other';
    }
  }
  try {
    return new Intl.PluralRules(resolved, options ?? undefined).select(count);
  } catch {
    return count === 1 ? 'one' : 'other';
  }
}

function formatMessageWithOptions(
  message: Message,
  locale: string,
  values: MessageValues,
  pluralOptions?: WarSliderPluralRules,
  numberingSystem?: string,
): string {
  const numOpts: Intl.NumberFormatOptions = numberingSystem
    ? { numberingSystem }
    : {};
  const formatCount = (n: number): string => {
    try {
      return formatNumber(n, locale, numOpts);
    } catch {
      return String(n);
    }
  };

  if (typeof message === 'string') {
    return message.replace(/\{([\w-]+)\}|#/g, (match, key?: string) => {
      if (key) {
        const val = Object.hasOwn(values, key) ? values[key] : undefined;
        if (val === undefined) return match;
        if (typeof val === 'number' && numberingSystem) {
          return formatCount(val);
        }
        return String(val);
      }
      const pluralArg =
        typeof values.count === 'number'
          ? values.count
          : typeof values.raw === 'number'
            ? values.raw
            : undefined;
      return pluralArg === undefined ? match : formatCount(pluralArg);
    });
  }

  const arg = Object.hasOwn(values, message.argument)
    ? values[message.argument]
    : undefined;
  if (message.type === 'select') {
    const selected =
      (arg !== undefined && Object.hasOwn(message.variants, String(arg))
        ? message.variants[String(arg)]
        : undefined) ?? message.variants.other;
    return formatMessageWithOptions(
      selected,
      locale,
      values,
      pluralOptions,
      numberingSystem,
    );
  }

  const count = typeof arg === 'number' && Number.isFinite(arg) ? arg : 0;
  const exactKey = `=${count}`;
  const category = getSliderPluralCategory(count, locale, pluralOptions);
  const chosen =
    (Object.hasOwn(message.variants, exactKey)
      ? message.variants[exactKey]
      : undefined) ??
    (Object.hasOwn(message.variants, category)
      ? message.variants[category]
      : undefined) ??
    message.variants.other;
  if (chosen === undefined) return formatCount(count);
  return formatMessageWithOptions(
    chosen,
    locale,
    { ...values, count },
    pluralOptions,
    numberingSystem,
  );
}

/** Formats a string, ICU plural/select template, or `Message` catalog entry safely. */
export function formatSliderMessage(
  template: unknown,
  locale = 'en',
  values: MessageValues = {},
  pluralOptions?: WarSliderPluralRules,
  numberingSystem?: string,
): string {
  const resolved = resolveLocale(locale);
  if (typeof template === 'string') {
    const parsed = /^\s*\{[^,]+,\s*(plural|select)\s*,/i.test(template)
      ? parseIcuMessage(template)
      : null;
    if (parsed) {
      return formatMessageWithOptions(
        parsed,
        resolved,
        values,
        pluralOptions,
        numberingSystem,
      );
    }
    if (!pluralOptions && !numberingSystem) {
      return formatMessage(template, resolved, values);
    }
    return formatMessageWithOptions(
      template,
      resolved,
      values,
      pluralOptions,
      numberingSystem,
    );
  }
  if (template && typeof template === 'object') {
    const issues = validateMessage(template);
    if (issues.length === 0) {
      return formatMessageWithOptions(
        template as Message,
        resolved,
        values,
        pluralOptions,
        numberingSystem,
      );
    }
    const variants = (template as { variants?: Record<string, unknown> })
      .variants;
    if (variants && typeof variants.other === 'string') {
      return formatMessage(variants.other, resolved, values);
    }
  }
  return '';
}

function segmentGraphemes(text: string, locale: string): string[] {
  try {
    const IntlAny = Intl as unknown as {
      Segmenter?: new (
        loc: string,
        opts: { granularity: 'grapheme' | 'word' },
      ) => { segment(input: string): Iterable<{ segment: string }> };
    };
    if (typeof IntlAny.Segmenter === 'function') {
      const seg = new IntlAny.Segmenter(resolveLocale(locale), {
        granularity: 'grapheme',
      });
      return Array.from(seg.segment(text), (s) => s.segment);
    }
  } catch {
    // Fallback to code points.
  }
  return Array.from(text);
}

/**
 * Truncates mixed-direction or complex-script text in the middle on grapheme
 * cluster boundaries so neither surrogate pairs nor joined letters tear.
 */
export function truncateBidiMiddle(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  if (!text || !Number.isFinite(maxLength) || maxLength <= 0) return text;
  const limit = Math.max(3, Math.floor(maxLength));
  const graphemes = segmentGraphemes(text, locale);
  if (graphemes.length <= limit) return text;
  const keep = limit - 1;
  const headCount = Math.ceil(keep / 2);
  const tailCount = Math.floor(keep / 2);
  const head = graphemes.slice(0, headCount).join('');
  const tail = tailCount > 0 ? graphemes.slice(-tailCount).join('') : '';
  return `${head}…${tail}`;
}

/** Shortens long labels using locale-aware word/grapheme segmentation. */
export function abbreviateSliderLabel(
  label: string,
  locale = 'en',
  maxLength = 12,
): string {
  const trimmed = label.trim();
  if (!trimmed) return label;
  const limit = Math.max(3, Math.floor(maxLength));
  const graphemes = segmentGraphemes(trimmed, locale);
  if (graphemes.length <= limit) return trimmed;

  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const compact = words
      .map((w, idx) => {
        if (idx === words.length - 1) return w;
        const g = segmentGraphemes(w, locale);
        return `${g[0] ?? ''}.`;
      })
      .join(' ');
    if (segmentGraphemes(compact, locale).length <= limit) {
      return compact;
    }
  }

  return `${graphemes.slice(0, limit - 1).join('').trimEnd()}…`;
}

/** Compares two strings according to locale collation rules. */
export function compareSliderLabels(
  a: string,
  b: string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): number {
  const resolved = resolveLocale(locale);
  try {
    return new Intl.Collator(resolved, options).compare(a, b);
  } catch {
    return a.localeCompare(b);
  }
}

/** Groups items by their locale-collated initial character/word bucket. */
export function groupSliderLabelsByLocale<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): Array<{ key: string; items: T[] }> {
  const resolved = resolveLocale(locale);
  const sorted = [...items].sort((a, b) =>
    compareSliderLabels(getLabel(a), getLabel(b), resolved, options),
  );
  const groups = new Map<string, T[]>();
  for (const item of sorted) {
    const raw = getLabel(item).trim();
    const first = segmentGraphemes(raw, resolved)[0]?.toLocaleUpperCase(resolved) || '#';
    let bucketKey = first;
    for (const existing of groups.keys()) {
      if (
        compareSliderLabels(existing, first, resolved, {
          sensitivity: 'base',
          ...options,
        }) === 0
      ) {
        bucketKey = existing;
        break;
      }
    }
    const list = groups.get(bucketKey);
    if (list) list.push(item);
    else groups.set(bucketKey, [item]);
  }
  return Array.from(groups.entries()).map(([key, list]) => ({
    key,
    items: list,
  }));
}

const PSEUDO_ACCENTS: Record<string, string> = {
  a: 'äá',
  e: 'ëé',
  i: 'ïí',
  o: 'öó',
  u: 'üú',
  A: 'Ä',
  E: 'Ë',
  I: 'Ï',
  O: 'Ö',
  U: 'Ü',
  c: 'ç',
  n: 'ñ',
  s: 'š',
  y: 'ÿ',
  z: 'ž',
};

/**
 * Generates pseudo-localized text for layout/clipping and untranslated-string
 * testing while leaving `{placeholder}` tokens intact.
 */
export function pseudoLocalizeText(
  text: string,
  options: {
    expand?: boolean;
    accent?: boolean;
    markUntranslated?: boolean;
    translated?: boolean;
  } = {},
): string {
  if (!text) return text;
  const {
    expand = true,
    accent = true,
    markUntranslated = true,
    translated = false,
  } = options;

  const transformed = text.replace(/(\{[\w-]+\})|([^{]+)/g, (seg, ph?: string) => {
    if (ph) return ph;
    if (!accent && !expand) return seg;
    let out = '';
    for (const ch of seg) {
      if (accent && Object.hasOwn(PSEUDO_ACCENTS, ch)) {
        out += PSEUDO_ACCENTS[ch];
      } else {
        out += ch;
      }
    }
    if (expand) {
      const padCount = Math.max(2, Math.ceil(seg.trim().length * 0.25));
      if (seg.trim().length > 0) {
        out = `${out}${'~'.repeat(Math.min(6, padCount))}`;
      }
    }
    return out;
  });

  if (markUntranslated && !translated) {
    return `[!! ${transformed} !!]`;
  }
  return `[${transformed}]`;
}

/** Resolves the regional first day of week (`1`=Mon .. `7`=Sun, `6`=Sat). */
export function getSliderWeekStart(locale = 'en'): number {
  const resolved = resolveLocale(locale);
  try {
    const loc = new Intl.Locale(resolved) as Intl.Locale & {
      getWeekInfo?: () => { firstDay?: number };
      weekInfo?: { firstDay?: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info && typeof info.firstDay === 'number') {
      return info.firstDay;
    }
  } catch {
    // Fallback below.
  }
  const region = new Intl.Locale(resolved).maximize().region ?? '';
  if (['SA', 'AE', 'EG', 'KW', 'QA', 'OM', 'BH', 'JO', 'SY', 'IQ'].includes(region)) {
    return 6;
  }
  if (['US', 'CA', 'JP', 'IL', 'BR', 'MX', 'TW', 'HK', 'PH', 'CO'].includes(region)) {
    return 7;
  }
  return 1;
}

/** Resolves the effective unit system (`metric`, `imperial`, `us`, or `uk`) for a locale. */
export function resolveUnitSystem(
  unitSystem: WarSliderUnitSystem,
  locale: string,
): Exclude<WarSliderUnitSystem, 'auto'> {
  if (unitSystem !== 'auto') return unitSystem;
  const region = new Intl.Locale(resolveLocale(locale)).maximize().region ?? '';
  if (region === 'US' || region === 'LR' || region === 'MM') return 'us';
  if (region === 'GB') return 'uk';
  return 'metric';
}

interface UnitPair {
  metric: string;
  imperial: string;
  toImperial: (v: number) => number;
  toMetric: (v: number) => number;
}

const UNIT_PAIRS: readonly UnitPair[] = [
  {
    metric: 'kilometer',
    imperial: 'mile',
    toImperial: (v) => v * 0.621371,
    toMetric: (v) => v / 0.621371,
  },
  {
    metric: 'meter',
    imperial: 'foot',
    toImperial: (v) => v * 3.28084,
    toMetric: (v) => v / 3.28084,
  },
  {
    metric: 'centimeter',
    imperial: 'inch',
    toImperial: (v) => v * 0.393701,
    toMetric: (v) => v / 0.393701,
  },
  {
    metric: 'kilogram',
    imperial: 'pound',
    toImperial: (v) => v * 2.20462,
    toMetric: (v) => v / 2.20462,
  },
  {
    metric: 'gram',
    imperial: 'ounce',
    toImperial: (v) => v * 0.035274,
    toMetric: (v) => v / 0.035274,
  },
  {
    metric: 'liter',
    imperial: 'gallon',
    toImperial: (v) => v * 0.264172,
    toMetric: (v) => v / 0.264172,
  },
  {
    metric: 'milliliter',
    imperial: 'fluid-ounce',
    toImperial: (v) => v * 0.033814,
    toMetric: (v) => v / 0.033814,
  },
  {
    metric: 'celsius',
    imperial: 'fahrenheit',
    toImperial: (v) => (v * 9) / 5 + 32,
    toMetric: (v) => ((v - 32) * 5) / 9,
  },
  {
    metric: 'kilometer-per-hour',
    imperial: 'mile-per-hour',
    toImperial: (v) => v * 0.621371,
    toMetric: (v) => v / 0.621371,
  },
];

/** Converts a unit value when an explicit `unitSystem` (`metric`/`imperial`/`us`/`uk`) differs from the unit. */
export function convertSliderUnit(
  value: number,
  unit: string,
  unitSystem: WarSliderUnitSystem,
): WarSliderUnitConversion {
  const trimmed = unit.trim();
  if (!trimmed || unitSystem === 'auto') {
    return { value, unit: trimmed, converted: false, originalUnit: trimmed };
  }
  const wantImperial = unitSystem === 'imperial' || unitSystem === 'us';
  const wantMetric = unitSystem === 'metric';
  const pair = UNIT_PAIRS.find(
    (p) => p.metric === trimmed || p.imperial === trimmed,
  );
  if (!pair) {
    return { value, unit: trimmed, converted: false, originalUnit: trimmed };
  }
  if (wantImperial && trimmed === pair.metric) {
    return {
      value: pair.toImperial(value),
      unit: pair.imperial,
      converted: true,
      originalUnit: trimmed,
    };
  }
  if (unitSystem === 'uk' && trimmed === pair.metric && pair.metric === 'kilometer') {
    return {
      value: pair.toImperial(value),
      unit: pair.imperial,
      converted: true,
      originalUnit: trimmed,
    };
  }
  if (wantMetric && trimmed === pair.imperial) {
    return {
      value: pair.toMetric(value),
      unit: pair.metric,
      converted: true,
      originalUnit: trimmed,
    };
  }
  return { value, unit: trimmed, converted: false, originalUnit: trimmed };
}
