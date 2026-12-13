export interface CascadingMessages {
  placeholder: string;
  search: string;
  clear: string;
  back: string;
  loading: string;
  empty: string;
  noResults: string;
  loadError: string;
  retry: string;
  required: string;
  selectAll: string;
  removeTag: string;
  level: string;
  loaded: string;
  results: string;
  selected: string;
  limit: string;
  more: string;
  selectedCount: string;
  loadMore: string;
}

export type CascadingMessageOverrides = Partial<CascadingMessages>;

export const cascadingSelectMessages: Record<string, CascadingMessages> = {
  en: {
    placeholder: 'Select',
    search: 'Search',
    clear: 'Clear',
    back: 'Back',
    loading: 'Loading',
    empty: 'No options',
    noResults: 'No results',
    loadError: 'Could not load options',
    retry: 'Retry',
    required: 'Please choose an option',
    selectAll: 'Select all',
    removeTag: 'Remove {label}',
    level: 'Level {level}, {count, plural, one {# option} other {# options}}',
    loaded: '{count, plural, one {# option} other {# options}} loaded',
    results: '{count, plural, one {# result} other {# results}}',
    selected: 'Selected {path}',
    limit: 'At most {max} can be selected',
    more: '+{count}',
    loadMore: 'Load more',
    selectedCount: '{count, plural, one {# selected} other {# selected}}',
  },
  es: {
    placeholder: 'Seleccionar',
    search: 'Buscar',
    clear: 'Borrar',
    back: 'Atras',
    loading: 'Cargando',
    empty: 'Sin opciones',
    noResults: 'Sin resultados',
    loadError: 'No se pudieron cargar las opciones',
    retry: 'Reintentar',
    required: 'Elija una opcion',
    selectAll: 'Seleccionar todo',
    removeTag: 'Quitar {label}',
    level: 'Nivel {level}, {count, plural, one {# opcion} other {# opciones}}',
    loaded: '{count, plural, one {# opcion} other {# opciones}} cargadas',
    results: '{count, plural, one {# resultado} other {# resultados}}',
    selected: 'Seleccionado {path}',
    limit: 'Se pueden elegir como maximo {max}',
    more: '+{count}',
    loadMore: 'Cargar mas',
    selectedCount:
      '{count, plural, one {# seleccionado} other {# seleccionados}}',
  },
  ar: {
    ...({} as CascadingMessages),
    placeholder: 'اختر',
    search: 'بحث',
    clear: 'مسح',
    back: 'رجوع',
    loading: 'جار التحميل',
    empty: 'لا خيارات',
    noResults: 'لا نتائج',
    loadError: 'تعذر تحميل الخيارات',
    retry: 'إعادة المحاولة',
    required: 'اختر خيارا',
    selectAll: 'تحديد الكل',
    removeTag: 'إزالة {label}',
    level: 'المستوى {level}، {count} خيارات',
    loaded: 'تم تحميل {count}',
    results: '{count} نتائج',
    selected: 'تم اختيار {path}',
    limit: 'الحد الأقصى {max}',
    more: '+{count}',
    loadMore: 'تحميل المزيد',
    selectedCount: 'تم اختيار {count}',
  },
};

/** Resolves the message table for a locale, falling back to English. */
export function cascadingSelectResolveMessages(
  locale: string,
  overrides: CascadingMessageOverrides = {},
): CascadingMessages {
  const base =
    cascadingSelectMessages[locale.split('-')[0] ?? 'en'] ??
    cascadingSelectMessages['en']!;
  return { ...cascadingSelectMessages['en']!, ...base, ...overrides };
}
