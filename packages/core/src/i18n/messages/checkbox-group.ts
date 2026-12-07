export const en = {
  checkboxGroupResults: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# result', other: '# results' },
  },
  checkboxGroupLinked: 'Unavailable based on linked selection',
  checkboxGroupSearch: 'Search options',
  checkboxGroupLoading: 'Loading options…',
  checkboxGroupEmpty: 'No options match your search.',
  checkboxGroupShowMore: 'Show {count} more options',
  checkboxGroupShowLess: 'Show fewer options',
  checkboxGroupActions: 'Selected option actions',
  checkboxGroupSelectedMark: 'selected',
  checkboxGroupChangeSummary:
    '{added} added, {removed} removed. {count} selected.',
  checkboxGroupSelectAll: 'Select all available options',
  checkboxGroupRequired: 'Select at least one option.',
  checkboxGroupMinimum: 'Select at least {count} options.',
  checkboxGroupMaximum: 'Select no more than {count} options.',
  checkboxGroupSummary: '{count} of {total} options selected.',
  checkboxGroupClearHidden:
    'Clear {count} selected options hidden by the current filter',
} as const;

export const es = {
  checkboxGroupResults: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# resultado', other: '# resultados' },
  },
  checkboxGroupLinked: 'No disponible según la selección vinculada',
  checkboxGroupSearch: 'Buscar opciones',
  checkboxGroupLoading: 'Cargando opciones…',
  checkboxGroupEmpty: 'No hay opciones que coincidan con la búsqueda.',
  checkboxGroupShowMore: 'Mostrar {count} opciones más',
  checkboxGroupShowLess: 'Mostrar menos opciones',
  checkboxGroupActions: 'Acciones de opciones seleccionadas',
  checkboxGroupSelectedMark: 'seleccionada',
  checkboxGroupChangeSummary:
    '{added} agregadas, {removed} eliminadas. {count} seleccionadas.',
  checkboxGroupSelectAll: 'Seleccionar todas las opciones disponibles',
  checkboxGroupRequired: 'Selecciona al menos una opción.',
  checkboxGroupMinimum: 'Selecciona al menos {count} opciones.',
  checkboxGroupMaximum: 'Selecciona como máximo {count} opciones.',
  checkboxGroupSummary: '{count} de {total} opciones seleccionadas.',
  checkboxGroupClearHidden:
    'Quitar {count} opciones seleccionadas ocultas por el filtro actual',
} as const;
