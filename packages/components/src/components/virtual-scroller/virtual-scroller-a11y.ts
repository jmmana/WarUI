/** Built-in screen reader texts of the virtual scroller, by language. */
const texts: Record<string, Record<string, string>> = {
  en: {
    loadStart: 'Loading more results',
    loadDone: '{count} results loaded, {total} total',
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
    printTruncated: 'Only the first {max} of {total} rows are printed.',
  },
  es: {
    loadStart: 'Cargando más resultados',
    loadDone: '{count} resultados cargados, {total} en total',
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
    printTruncated: 'Solo se imprimen las primeras {max} de {total} filas.',
  },
  ar: {
    loadStart: 'جارٍ تحميل المزيد من النتائج',
    loadDone: 'تم تحميل {count} نتيجة، من أصل {total}',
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
};

/** A screen reader text in a language, after the consumer overrides. */
export function virtualScrollerText(
  language: string,
  key: string,
  values: Record<string, string | number> = {},
  overrides: Record<string, string> | null = null,
): string {
  let text =
    overrides?.[key] ??
    texts[language.slice(0, 2).toLowerCase()]?.[key] ??
    texts.en![key] ??
    key;
  for (const [name, value] of Object.entries(values))
    text = text.split(`{${name}}`).join(String(value));
  return text;
}

/** Whether an element takes typed text, so typeahead must stay out of it. */
export function virtualScrollerEditable(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el?.closest?.(
    'input, textarea, select, [contenteditable=""], [contenteditable="true"]',
  );
}
