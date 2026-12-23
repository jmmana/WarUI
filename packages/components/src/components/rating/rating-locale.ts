/** Message keys of the rating that a locale dictionary can translate. */
export interface WarRatingStrings {
  /** Default accessible name of the slider. */
  ratingField: string;
  /** Value text, with `{value}` and `{max}`. */
  ratingValue: string;
  /** Value text with a tooltip label: `{value}`, `{max}` and `{label}`. */
  ratingValueLabel: string;
  /** Visible score readout: `{value}` and `{max}`. */
  ratingScore: string;
  /** Validation message of a required rating without a value. */
  ratingRequired: string;
}

/** Partial override of the built-in strings; `locale` selects the language too. */
export type WarRatingI18n = Partial<WarRatingStrings> & { locale?: string };

type Dictionary = Readonly<Record<string, string>>;

/** Packs a field, value and requirement into a locale message record. @exception default-path */
function pack(
  field: string,
  value: string,
  required: string,
  comma = ', ',
): Dictionary {
  return {
    ratingField: field,
    ratingValue: value,
    ratingValueLabel: `${value}${comma}{label}`,
    ratingScore: '{value} / {max}',
    ratingRequired: required,
  };
}

/**
 * Built-in dictionaries by lowercase tag. `en` and `es` live in the core
 * catalog; every other language ships here so it works offline and sync.
 */
const builtIn: ReadonlyMap<string, Dictionary> = new Map<string, Dictionary>([
  ['fr', pack('Note', '{value} sur {max}', 'Sélectionnez une note.')],
  ['de', pack('Bewertung', '{value} von {max}', 'Wählen Sie eine Bewertung.')],
  ['pt', pack('Avaliação', '{value} de {max}', 'Selecione uma avaliação.')],
  ['it', pack('Valutazione', '{value} su {max}', 'Seleziona una valutazione.')],
  ['nl', pack('Beoordeling', '{value} van {max}', 'Selecteer een beoordeling.')],
  ['pl', pack('Ocena', '{value} z {max}', 'Wybierz ocenę.')],
  ['ru', pack('Оценка', '{value} из {max}', 'Выберите оценку.')],
  ['uk', pack('Оцінка', '{value} з {max}', 'Виберіть оцінку.')],
  ['ar', pack('التقييم', '{value} من {max}', 'اختر تقييمًا.', '، ')],
  ['he', pack('דירוג', '{value} מתוך {max}', 'בחר דירוג.')],
  [
    'ja',
    pack('評価', '{max}段階中{value}', '評価を選択してください。', '、'),
  ],
  ['ko', pack('평점', '{max}점 만점에 {value}점', '평점을 선택하세요.')],
  ['zh-cn', pack('评分', '{max} 分中的 {value} 分', '请选择评分。', '，')],
  ['zh-tw', pack('評分', '{max} 分中的 {value} 分', '請選擇評分。', '，')],
  ['hi', pack('रेटिंग', '{max} में से {value}', 'रेटिंग चुनें।')],
  [
    'tr',
    pack('Derecelendirme', '{max} üzerinden {value}', 'Bir derecelendirme seçin.'),
  ],
  ['vi', pack('Đánh giá', '{value} trên {max}', 'Hãy chọn một đánh giá.')],
  ['id', pack('Peringkat', '{value} dari {max}', 'Pilih peringkat.')],
]);

const registered = new Map<string, Dictionary>();
const listeners = new Set<() => void>();

/** Lowercase canonical tag, or undefined when `code` is not a valid BCP 47 tag. @exception default-path */
function normalizeTag(code: unknown): string | undefined {
  if (typeof code !== 'string' || !code.trim()) return undefined;
  try {
    return Intl.getCanonicalLocales(code.trim())[0]?.toLowerCase();
  } catch {
    return undefined;
  }
}

/** Dictionary keys to try for a locale, most specific first (`es-MX` then `es`). @exception default-path */
export function candidateTags(locale: string): string[] {
  const tag = normalizeTag(locale);
  if (!tag) return [];
  let parsed: Intl.Locale;
  try {
    parsed = new Intl.Locale(tag);
  } catch {
    return [tag];
  }
  const tags = [tag];
  const { language, script, region } = parsed;
  if (language === 'zh') {
    const traditional =
      script === 'Hant' ||
      (script === undefined && ['TW', 'HK', 'MO'].includes(region ?? ''));
    tags.push(traditional ? 'zh-tw' : 'zh-cn');
  }
  if (!tags.includes(language)) tags.push(language);
  return tags;
}

/**
 * Adds or replaces strings for a language (`fr`, `es-MX`, `pt-BR`); missing
 * keys keep the built-in text. Mounted ratings re-render. Invalid codes and
 * non-string entries are ignored.
 * @exception sync-public-contract: exported function registerRatingLocale is public API; apps call it before the first render.
 */
export function registerLocale(
  code: string,
  dictionary: Partial<WarRatingStrings> | Readonly<Record<string, string>>,
): void {
  const tag = normalizeTag(code);
  if (!tag || typeof dictionary !== 'object') return;
  const clean: Record<string, string> = { ...registered.get(tag) };
  for (const [key, text] of Object.entries(dictionary))
    if (typeof text === 'string') clean[key] = text;
  registered.set(tag, clean);
  for (const listener of [...listeners]) listener();
}

/** Calls `listener` after every `registerLocale()`; returns the function that stops it. @exception default-path */
export function subscribeLocales(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The template for `key` from registered or built-in dictionaries, if any. @exception default-path */
export function lookupTemplate(
  locale: string,
  key: string,
): string | undefined {
  const tags = candidateTags(locale);
  for (const source of [registered, builtIn])
    for (const tag of tags) {
      const text = source.get(tag)?.[key];
      if (text !== undefined) return text;
    }
  return undefined;
}
