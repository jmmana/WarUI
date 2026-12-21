/** Built-in screen reader texts of the virtual scroller, by language. */
const texts: Record<string, Record<string, string>> = {
  en: {
    loading: 'Loading',
    noData: 'No data',
    noResults: 'No results',
    failed: 'Failed to load',
    retry: 'Retry',
    indicator: 'Item {first} of {total}',
    loadStart: 'Loading more results',
    loadDone: '{count} results loaded, {total} total',
    'loadDone.one': '{count} result loaded, {total} total',
    loadError: 'Failed to load. Use retry to try again.',
    keyboardHint:
      'Use the arrow keys to move, Home and End to jump, Page Up and Page Down to move by a page.',
    positionRange: 'Showing items {from} to {to} of {total}',
    positionNow: 'Item {index} of {total}, {percent} percent',
    loadingItem: 'Loading item {index}',
    empty: 'No items',
    itemOf: 'Item {index} of {total}',
    endOfFeed: 'End of feed',
    totalResolved: '{total} results',
    searchResult: '{count} matches',
    showAll: 'Show all rows (enables find in page)',
    showAllTooLarge: 'Too many rows to show at once. Use the search box.',
    search: 'Search rows',
    moved: 'Moved to position {position} of {count}',
    moveUp: 'Move item {position} of {count} up',
    moveDown: 'Move item {position} of {count} down',
    printTruncated: 'Only the first {max} of {total} rows are printed.',
  },
  es: {
    loading: 'Cargando',
    noData: 'Sin datos',
    noResults: 'Sin resultados',
    failed: 'No se pudo cargar',
    retry: 'Reintentar',
    indicator: 'Elemento {first} de {total}',
    loadStart: 'Cargando más resultados',
    loadDone: '{count} resultados cargados, {total} en total',
    'loadDone.one': '{count} resultado cargado, {total} en total',
    loadError: 'No se pudo cargar. Use reintentar para volver a intentarlo.',
    keyboardHint:
      'Use las flechas para moverse, Inicio y Fin para saltar, Re Pág y Av Pág para moverse por página.',
    positionRange: 'Mostrando elementos {from} a {to} de {total}',
    positionNow: 'Elemento {index} de {total}, {percent} por ciento',
    loadingItem: 'Cargando elemento {index}',
    empty: 'Sin elementos',
    itemOf: 'Elemento {index} de {total}',
    endOfFeed: 'Fin de la lista',
    totalResolved: '{total} resultados',
    searchResult: '{count} coincidencias',
    showAll: 'Mostrar todas las filas (permite buscar en la página)',
    showAllTooLarge: 'Hay demasiadas filas. Use el cuadro de búsqueda.',
    search: 'Buscar filas',
    moved: 'Movido a la posición {position} de {count}',
    moveUp: 'Subir el elemento {position} de {count}',
    moveDown: 'Bajar el elemento {position} de {count}',
    printTruncated: 'Solo se imprimen las primeras {max} de {total} filas.',
  },
  ar: {
    loading: 'جارٍ التحميل',
    noData: 'لا توجد بيانات',
    noResults: 'لا توجد نتائج',
    failed: 'تعذر التحميل',
    retry: 'إعادة المحاولة',
    indicator: 'العنصر {first} من {total}',
    loadStart: 'جارٍ تحميل المزيد من النتائج',
    loadDone: 'تم تحميل {count} نتيجة، من أصل {total}',
    'loadDone.zero': 'لم يتم تحميل أي نتيجة، من أصل {total}',
    'loadDone.one': 'تم تحميل نتيجة واحدة، من أصل {total}',
    'loadDone.two': 'تم تحميل نتيجتين، من أصل {total}',
    'loadDone.few': 'تم تحميل {count} نتائج، من أصل {total}',
    'loadDone.many': 'تم تحميل {count} نتيجة، من أصل {total}',
    loadError: 'تعذر التحميل. استخدم إعادة المحاولة.',
    keyboardHint:
      'استخدم مفاتيح الأسهم للتنقل، وHome وEnd للقفز، وPage Up وPage Down للتنقل بالصفحة.',
    positionRange: 'عرض العناصر من {from} إلى {to} من {total}',
    positionNow: 'العنصر {index} من {total}، {percent} بالمئة',
    loadingItem: 'جارٍ تحميل العنصر {index}',
    empty: 'لا توجد عناصر',
    itemOf: 'العنصر {index} من {total}',
    endOfFeed: 'نهاية القائمة',
    totalResolved: '{total} نتيجة',
    searchResult: '{count} تطابق',
    showAll: 'عرض كل الصفوف (يتيح البحث في الصفحة)',
    showAllTooLarge: 'عدد الصفوف كبير جدا. استخدم مربع البحث.',
    search: 'بحث في الصفوف',
    moved: 'تم النقل إلى الموضع {position} من {count}',
    printTruncated: 'تتم طباعة أول {max} من {total} صف فقط.',
  },
  he: {
    loading: 'טוען',
    noData: 'אין נתונים',
    noResults: 'אין תוצאות',
    failed: 'הטעינה נכשלה',
    retry: 'נסה שוב',
    loadDone: 'נטענו {count} תוצאות, {total} בסך הכול',
    'loadDone.one': 'נטענה תוצאה אחת, {total} בסך הכול',
    indicator: 'פריט {first} מתוך {total}',
  },
  fa: {
    loading: 'در حال بارگذاری',
    noData: 'داده‌ای نیست',
    noResults: 'نتیجه‌ای نیست',
    failed: 'بارگذاری ناموفق بود',
    retry: 'تلاش دوباره',
    loadDone: '{count} نتیجه بارگذاری شد، از {total}',
    indicator: 'مورد {first} از {total}',
  },
  ja: {
    loading: '読み込み中',
    noData: 'データがありません',
    noResults: '結果がありません',
    failed: '読み込みに失敗しました',
    retry: '再試行',
    loadDone: '{count}件を読み込みました（全{total}件）',
    indicator: '{total}件中{first}件目',
  },
  de: {
    loading: 'Wird geladen',
    noData: 'Keine Daten',
    noResults: 'Keine Ergebnisse',
    failed: 'Laden fehlgeschlagen',
    retry: 'Erneut versuchen',
    loadDone: '{count} Ergebnisse geladen, {total} insgesamt',
    'loadDone.one': '{count} Ergebnis geladen, {total} insgesamt',
    indicator: 'Eintrag {first} von {total}',
  },
  pl: {
    loadDone: 'Załadowano {count} wyników, razem {total}',
    'loadDone.one': 'Załadowano {count} wynik, razem {total}',
    'loadDone.few': 'Załadowano {count} wyniki, razem {total}',
  },
  ru: {
    loadDone: 'Загружено {count} результатов, всего {total}',
    'loadDone.one': 'Загружен {count} результат, всего {total}',
    'loadDone.few': 'Загружено {count} результата, всего {total}',
  },
};

const registry = new Map<string, Record<string, string>>();

/** Adds or extends the texts of a language for every scroller. */
export function virtualScrollerRegisterLocale(
  locale: string,
  messages: Record<string, string>,
): void {
  registry.set(locale.toLowerCase(), {
    ...registry.get(locale.toLowerCase()),
    ...messages,
  });
}

/** Languages whose text runs from right to left. */
export function virtualScrollerLanguageIsRtl(language: string): boolean {
  return ['ar', 'he', 'fa', 'ur'].includes(language.slice(0, 2).toLowerCase());
}

/** The key of the plural form that fits `count`, or the key itself. */
function resolvePluralName(
  language: string,
  key: string,
  values: Record<string, string | number>,
  find: (name: string) => string | undefined,
): string {
  if (typeof values.count !== 'number') return key;
  let category = 'other';
  try {
    category = new Intl.PluralRules(language || 'en').select(values.count);
  } catch {
    /* an unknown language falls back to English rules */
  }
  return category !== 'other' && find(`${key}.${category}`) !== undefined
    ? `${key}.${category}`
    : key;
}

/** Replaces every {placeholder}; numbers use the language's number format. */
function formatTextValues(
  text: string,
  language: string,
  values: Record<string, string | number>,
  numberingSystem: string,
): string {
  let format: Intl.NumberFormat | null = null;
  try {
    format = new Intl.NumberFormat(language || 'en', {
      numberingSystem: numberingSystem || undefined,
    });
  } catch {
    format = null;
  }
  let result = text;
  for (const [item, value] of Object.entries(values))
    result = result
      .split(`{${item}}`)
      .join(
        typeof value === 'number' && format
          ? format.format(value)
          : String(value),
      );
  return result;
}

/**
 * A screen reader text in a language. Order: your overrides, the registered
 * locale, its base language, the built-in locale, its base language, English.
 * A text with plural forms picks one with Intl.PluralRules from `count`, and
 * numbers use Intl.NumberFormat for the language and numbering system.
 */
export function getVirtualScrollerText(
  language: string,
  key: string,
  values: Record<string, string | number> = {},
  overrides: Record<string, string> | null = null,
  numberingSystem = '',
): string {
  const full = language.toLowerCase();
  const base = full.slice(0, 2);
  const tables = [
    registry.get(full),
    registry.get(base),
    texts[full],
    texts[base],
    texts.en,
  ];
  const find = (name: string) => {
    if (overrides?.[name]) return overrides[name];
    for (const table of tables) if (table?.[name]) return table[name];
    return undefined;
  };
  const name = resolvePluralName(language, key, values, find);
  const text = find(name) ?? find(key) ?? key;
  return formatTextValues(text, language, values, numberingSystem) || key;
}

/** Whether an element takes typed text, so typeahead must stay out of it. */
export function virtualScrollerEditable(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el?.closest?.(
    'input, textarea, select, [contenteditable=""], [contenteditable="true"]',
  );
}

export { getVirtualScrollerText as virtualScrollerText };
