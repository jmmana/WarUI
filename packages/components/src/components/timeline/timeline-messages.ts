export interface WarTimelineMessages {
  timeline: string;
  empty: string;
  loading: string;
  error: string;
  retry: string;
  now: string;
  today: string;
  /** Plural forms; `{count}` is replaced. */
  events_one: string;
  events_other: string;
  events_two?: string;
  events_few?: string;
  events_many?: string;
  events_zero?: string;
  more: string;
  less: string;
  approximate: string;
  uncertain: string;
  ongoing: string;
  milestone: string;
  deadline: string;
  overdue: string;
  conflict: string;
  progress: string;
  search: string;
  edit: string;
  remove: string;
  close: string;
  comment: string;
  addComment: string;
  selected: string;
  moved: string;
  added: string;
  removed: string;
  updated: string;
  date: string;
  title: string;
  type: string;
  group: string;
  end: string;
  newEvent: string;
  zoomIn: string;
  zoomOut: string;
  fit: string;
  summary: string;
  baseline: string;
  you: string;
}

const en: WarTimelineMessages = {
  timeline: 'Timeline',
  empty: 'No events',
  loading: 'Loading events',
  error: 'Events could not be loaded',
  retry: 'Retry',
  now: 'Now',
  today: 'Today',
  events_one: '{count} event',
  events_other: '{count} events',
  more: 'Show more',
  less: 'Show less',
  approximate: 'approximately',
  uncertain: 'uncertain',
  ongoing: 'ongoing',
  milestone: 'Milestone',
  deadline: 'Deadline',
  overdue: 'overdue',
  conflict: 'overlaps another event',
  progress: 'Progress',
  search: 'Search events',
  edit: 'Edit',
  remove: 'Delete',
  close: 'Close',
  comment: 'Comment',
  addComment: 'Add comment',
  selected: 'selected',
  moved: 'moved',
  added: 'added',
  removed: 'removed',
  updated: 'updated',
  date: 'Date',
  title: 'Title',
  type: 'Type',
  group: 'Group',
  end: 'End',
  newEvent: 'New event',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fit: 'Fit',
  summary: '{events} from {from} to {to}',
  baseline: 'baseline',
  you: 'You',
};

export const warTimelineLocales: Record<string, WarTimelineMessages> = {
  en,
  es: {
    timeline: 'Línea de tiempo',
    empty: 'Sin eventos',
    loading: 'Cargando eventos',
    error: 'No se pudieron cargar los eventos',
    retry: 'Reintentar',
    now: 'Ahora',
    today: 'Hoy',
    events_one: '{count} evento',
    events_other: '{count} eventos',
    more: 'Ver más',
    less: 'Ver menos',
    approximate: 'aproximadamente',
    uncertain: 'incierto',
    ongoing: 'en curso',
    milestone: 'Hito',
    deadline: 'Fecha límite',
    overdue: 'vencido',
    conflict: 'se cruza con otro evento',
    progress: 'Avance',
    search: 'Buscar eventos',
    edit: 'Editar',
    remove: 'Eliminar',
    close: 'Cerrar',
    comment: 'Comentario',
    addComment: 'Añadir comentario',
    selected: 'seleccionado',
    moved: 'movido',
    added: 'añadido',
    removed: 'eliminado',
    updated: 'actualizado',
    date: 'Fecha',
    title: 'Título',
    type: 'Tipo',
    group: 'Grupo',
    end: 'Fin',
    newEvent: 'Evento nuevo',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    fit: 'Ajustar',
    summary: '{events} de {from} a {to}',
    baseline: 'línea base',
    you: 'Tú',
  },
  ar: {
    ...en,
    timeline: 'الخط الزمني',
    empty: 'لا توجد أحداث',
    loading: 'جارٍ تحميل الأحداث',
    now: 'الآن',
    today: 'اليوم',
    events_zero: 'لا أحداث',
    events_one: 'حدث واحد',
    events_two: 'حدثان',
    events_few: '{count} أحداث',
    events_many: '{count} حدثًا',
    events_other: '{count} حدث',
    more: 'عرض المزيد',
    less: 'عرض أقل',
    search: 'ابحث في الأحداث',
    close: 'إغلاق',
  },
};

export function registerTimelineLocale(
  locale: string,
  messages: Partial<WarTimelineMessages>,
): void {
  const base = locale.toLowerCase().split('-')[0]!;
  warTimelineLocales[locale.toLowerCase()] = {
    ...(warTimelineLocales[base] ?? en),
    ...messages,
  };
}
