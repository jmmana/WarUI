export interface WarScrollAreaMessages {
  region: string;
  scrollbarVertical: string;
  scrollbarHorizontal: string;
  up: string;
  down: string;
  backward: string;
  forward: string;
  top: string;
  bottom: string;
  start: string;
  end: string;
  /** `{percent}` is replaced. */
  progress: string;
  /** `{item}` and `{count}` are replaced. */
  position: string;
  pull: string;
  release: string;
  refreshing: string;
  loading: string;
  marker: string;
}

export const warScrollAreaLocales: Record<string, WarScrollAreaMessages> = {
  en: {
    region: 'Scrollable content',
    scrollbarVertical: 'Vertical scrollbar',
    scrollbarHorizontal: 'Horizontal scrollbar',
    up: 'Scroll up',
    down: 'Scroll down',
    backward: 'Scroll backward',
    forward: 'Scroll forward',
    top: 'Reached the top',
    bottom: 'Reached the bottom',
    start: 'Reached the start',
    end: 'Reached the end',
    progress: 'Scrolled {percent}',
    position: 'Item {item} of {count}',
    pull: 'Pull to refresh',
    release: 'Release to refresh',
    refreshing: 'Refreshing',
    loading: 'Loading more',
    marker: 'Go to marker',
  },
  es: {
    region: 'Contenido desplazable',
    scrollbarVertical: 'Barra de desplazamiento vertical',
    scrollbarHorizontal: 'Barra de desplazamiento horizontal',
    up: 'Subir',
    down: 'Bajar',
    backward: 'Retroceder',
    forward: 'Avanzar',
    top: 'Principio alcanzado',
    bottom: 'Final alcanzado',
    start: 'Inicio alcanzado',
    end: 'Fin alcanzado',
    progress: 'Desplazado {percent}',
    position: 'Elemento {item} de {count}',
    pull: 'Desliza para actualizar',
    release: 'Suelta para actualizar',
    refreshing: 'Actualizando',
    loading: 'Cargando más',
    marker: 'Ir al marcador',
  },
  ar: {
    region: 'محتوى قابل للتمرير',
    scrollbarVertical: 'شريط التمرير العمودي',
    scrollbarHorizontal: 'شريط التمرير الأفقي',
    up: 'تمرير لأعلى',
    down: 'تمرير لأسفل',
    backward: 'تمرير للخلف',
    forward: 'تمرير للأمام',
    top: 'وصلت إلى الأعلى',
    bottom: 'وصلت إلى الأسفل',
    start: 'وصلت إلى البداية',
    end: 'وصلت إلى النهاية',
    progress: 'تم التمرير {percent}',
    position: 'العنصر {item} من {count}',
    pull: 'اسحب للتحديث',
    release: 'اترك للتحديث',
    refreshing: 'جارٍ التحديث',
    loading: 'جارٍ تحميل المزيد',
    marker: 'الانتقال إلى العلامة',
  },
};

export function registerScrollAreaLocale(
  locale: string,
  messages: Partial<WarScrollAreaMessages>,
): void {
  const base = locale.toLowerCase().split('-')[0]!;
  warScrollAreaLocales[locale.toLowerCase()] = {
    ...(warScrollAreaLocales[base] ?? warScrollAreaLocales['en']!),
    ...messages,
  };
}
