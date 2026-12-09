/**
 * Texts of `<war-grid>`: toolbar, menus, status bar, validation and the
 * renderer. English and Spanish are built in; `localeText` overrides any key.
 */
import type { GridViewTexts } from './view/grid-view.js';

export interface WarGridTexts {
  readonly gridLabel: string;
  readonly toolbarLabel: string;
  readonly search: string;
  readonly searchAll: string;
  readonly density: string;
  readonly densityCompact: string;
  readonly densityStandard: string;
  readonly densityComfortable: string;
  readonly columns: string;
  readonly sortAscending: string;
  /** Spoken with `announce` after a sort or filter change. */
  readonly announceSorted: (columns: string) => string;
  readonly announceUnsorted: string;
  readonly announceAscending: string;
  readonly announceDescending: string;
  readonly announceRows: (rows: number) => string;
  readonly sortDescending: string;
  readonly sortClear: string;
  readonly hideColumn: string;
  readonly showAllColumns: string;
  readonly copy: string;
  readonly columnMenu: (header: string) => string;
  readonly cellMenu: string;
  readonly statusRows: (shown: number, total: number) => string;
  readonly statusSelected: (count: number) => string;
  readonly statusAggregates: (
    header: string,
    sum: number,
    average: number,
  ) => string;
  readonly validationSummary: string;
  readonly validationCounts: (errors: number, warnings: number) => string;
  readonly validationNone: string;
  readonly validationIssue: (
    rowId: string,
    header: string | undefined,
    message: string,
  ) => string;
  readonly validationError: string;
  readonly validationWarning: string;
  readonly changesLabel: string;
  readonly changesCount: (count: number) => string;
  readonly undo: string;
  readonly redo: string;
  readonly save: string;
  readonly cancel: string;
  readonly saveProgress: (done: number, total: number) => string;
  readonly discardAll: string;
  readonly editLabel: (header: string) => string;
  readonly editRowLabel: string;
  readonly addRowLabel: string;
  readonly deleteRowsLabel: string;
  readonly pasteLabel: (cells: number) => string;
  readonly pasteType: (header: string, type: 'number' | 'boolean') => string;
  readonly pasteSummary: (valid: number, invalid: number) => string;
  readonly pasteValid: string;
  readonly pasteAll: string;
  readonly saveFailed: (rows: number, reason: string) => string;
  readonly retry: string;
  readonly serverLoading: string;
  readonly serverError: string;
  readonly serverMore: string;
  readonly rangeCells: string;
  readonly rangeSum: string;
  readonly rangeMin: string;
  readonly rangeMax: string;
  readonly rangeAverage: string;
  readonly discardFailed: string;
  readonly conflictCount: (rows: number) => string;
  readonly conflictReview: string;
  readonly conflictTitle: (rowId: string) => string;
  readonly conflictDeleted: (rowId: string) => string;
  readonly conflictMerged: string;
  readonly conflictBase: string;
  readonly conflictMine: string;
  readonly conflictTheirs: string;
  readonly conflictResolve: string;
  readonly conflictRecreate: string;
  readonly conflictDiscard: string;
  readonly historyLabel: string;
  readonly saved: string;
  readonly unsaved: string;
  readonly logLabel: string;
  readonly logExport: string;
  readonly panelColumns: string;
  readonly panelFilters: string;
  readonly panelPivot: string;
  readonly pivotRole: string;
  readonly pivotNone: string;
  readonly pivotRows: string;
  readonly pivotColumns: string;
  readonly pivotValues: string;
  readonly pivotAggregate: string;
  readonly sideBarLabel: string;
  readonly resizePanel: string;
  readonly selectAllColumns: string;
  readonly searchColumns: string;
  readonly moveUp: string;
  readonly moveDown: string;
  readonly groupBy: string;
  readonly rowGroups: string;
  readonly rowGroupsEmpty: string;
  readonly removeGroup: (header: string) => string;
  readonly clearFilters: string;
  readonly filterActive: string;
  readonly filtersActiveOnly: string;
  readonly filterColumn: (header: string) => string;
  readonly paletteLabel: string;
  readonly palettePlaceholder: string;
  readonly paletteEmpty: string;
  readonly paletteRecent: string;
  readonly cmdShow: (header: string) => string;
  readonly cmdHide: (header: string) => string;
  readonly cmdGoTo: (header: string) => string;
  readonly cmdSortAsc: (header: string) => string;
  readonly cmdSortDesc: (header: string) => string;
  readonly cmdOpenPanel: (label: string) => string;
  readonly cmdClosePanel: string;
  readonly catColumns: string;
  readonly catSort: string;
  readonly catFilter: string;
  readonly catView: string;
  readonly catPanels: string;
  readonly catExport: string;
  readonly catCustom: string;
  readonly exportLabel: string;
  readonly exportCopy: string;
  readonly exportScopeAll: string;
  readonly exportScopeFiltered: string;
  readonly exportScopeSelected: string;
  readonly back: string;
}

const number = (value: number, locale: string) =>
  value.toLocaleString(locale, { maximumFractionDigits: 2 });

const english: WarGridTexts = {
  gridLabel: 'Data grid',
  toolbarLabel: 'Grid tools',
  search: 'Search',
  searchAll: 'Search all columns',
  density: 'Density',
  densityCompact: 'Compact',
  densityStandard: 'Standard',
  densityComfortable: 'Comfortable',
  columns: 'Columns',
  sortAscending: 'Sort ascending',
  announceSorted: (columns) => `Sorted by ${columns}`,
  announceUnsorted: 'Sorting removed',
  announceAscending: 'ascending',
  announceDescending: 'descending',
  announceRows: (rows) => `Rows shown: ${rows}`,
  sortDescending: 'Sort descending',
  sortClear: 'Clear sort',
  hideColumn: 'Hide column',
  showAllColumns: 'Show all columns',
  copy: 'Copy',
  columnMenu: (header) => `${header} column menu`,
  cellMenu: 'Cell menu',
  statusRows: (shown, total) =>
    shown === total
      ? `Rows: ${number(total, 'en')}`
      : `Rows: ${number(shown, 'en')} of ${number(total, 'en')}`,
  statusSelected: (count) => `Selected: ${number(count, 'en')}`,
  statusAggregates: (header, sum, average) =>
    `${header}: sum ${number(sum, 'en')}, average ${number(average, 'en')}`,
  validationSummary: 'Validation summary',
  validationCounts: (errors, warnings) =>
    `${errors} ${errors === 1 ? 'error' : 'errors'}, ${warnings} ${warnings === 1 ? 'warning' : 'warnings'}`,
  validationNone: 'No validation errors',
  validationIssue: (rowId, header, message) =>
    `Row ${rowId}${header ? `, ${header}` : ''}: ${message}`,
  validationError: 'Error',
  validationWarning: 'Warning',
  changesLabel: 'Pending changes',
  changesCount: (count) => `Changes: ${count}`,
  undo: 'Undo',
  redo: 'Redo',
  save: 'Save',
  cancel: 'Cancel',
  saveProgress: (done, total) => `Saving ${done} of ${total}`,
  discardAll: 'Discard all',
  editLabel: (header) => `Edit ${header}`,
  editRowLabel: 'Edit',
  addRowLabel: 'Add row',
  deleteRowsLabel: 'Delete rows',
  pasteLabel: (cells) => `Paste ${cells} cells`,
  pasteType: (header, type) =>
    `${header} must be ${type === 'number' ? 'a number' : 'true or false'}`,
  pasteSummary: (valid, invalid) =>
    `Paste: ${valid} valid cells, ${invalid} invalid`,
  pasteValid: 'Apply valid cells',
  pasteAll: 'Apply all and mark errors',
  saveFailed: (rows, reason) => `Rows not saved: ${rows}. ${reason}`,
  retry: 'Retry now',
  serverLoading: 'Loading rows…',
  serverError: 'The rows could not be loaded.',
  serverMore: 'Loading more rows…',
  rangeCells: 'Cells',
  rangeSum: 'Sum',
  rangeMin: 'Min',
  rangeMax: 'Max',
  rangeAverage: 'Average',
  discardFailed: 'Discard failed changes',
  conflictCount: (rows) => `Rows in conflict: ${rows}`,
  conflictReview: 'Review conflict',
  conflictTitle: (rowId) => `Row ${rowId} was changed by someone else`,
  conflictDeleted: (rowId) => `Row ${rowId} was deleted by someone else`,
  conflictMerged: 'merged automatically',
  conflictBase: 'before',
  conflictMine: 'Mine',
  conflictTheirs: 'Theirs',
  conflictResolve: 'Resolve',
  conflictRecreate: 'Create it again',
  conflictDiscard: 'Discard my changes',
  historyLabel: 'History',
  saved: 'saved',
  unsaved: 'not saved',
  logLabel: 'Transaction log',
  logExport: 'Export JSON',
  panelColumns: 'Columns',
  panelFilters: 'Filters',
  panelPivot: 'Pivot',
  pivotRole: 'Use in pivot',
  pivotNone: 'Not used',
  pivotRows: 'Row group',
  pivotColumns: 'Column label',
  pivotValues: 'Value',
  pivotAggregate: 'Aggregation',
  sideBarLabel: 'Tool panels',
  resizePanel: 'Resize panel',
  selectAllColumns: 'All columns',
  searchColumns: 'Search columns',
  moveUp: 'Move up',
  moveDown: 'Move down',
  groupBy: 'Group by',
  rowGroups: 'Row groups',
  rowGroupsEmpty: 'No groups',
  removeGroup: (header) => `Stop grouping by ${header}`,
  clearFilters: 'Clear all filters',
  filterActive: 'active',
  filtersActiveOnly: 'Only active filters',
  filterColumn: (header) => `Filter ${header}`,
  paletteLabel: 'Command palette',
  palettePlaceholder: 'Type a command',
  paletteEmpty: 'No commands found',
  paletteRecent: 'Recent',
  cmdShow: (header) => `Show ${header}`,
  cmdHide: (header) => `Hide ${header}`,
  cmdGoTo: (header) => `Go to ${header}`,
  cmdSortAsc: (header) => `Sort ${header} ascending`,
  cmdSortDesc: (header) => `Sort ${header} descending`,
  cmdOpenPanel: (label) => `Open panel: ${label}`,
  cmdClosePanel: 'Close panel',
  catColumns: 'Columns',
  catSort: 'Sort',
  catFilter: 'Filter',
  catView: 'View',
  catPanels: 'Panels',
  catExport: 'Export',
  catCustom: 'Commands',
  exportLabel: 'Export',
  exportCopy: 'Copy to clipboard',
  exportScopeAll: 'All rows',
  exportScopeFiltered: 'Filtered rows',
  exportScopeSelected: 'Selected rows',
  back: 'Back',
};

const spanish: WarGridTexts = {
  gridLabel: 'Tabla de datos',
  toolbarLabel: 'Herramientas de la tabla',
  search: 'Buscar',
  searchAll: 'Buscar en todas las columnas',
  density: 'Densidad',
  densityCompact: 'Compacta',
  densityStandard: 'Estándar',
  densityComfortable: 'Amplia',
  columns: 'Columnas',
  sortAscending: 'Orden ascendente',
  announceSorted: (columns) => `Ordenado por ${columns}`,
  announceUnsorted: 'Orden quitado',
  announceAscending: 'ascendente',
  announceDescending: 'descendente',
  announceRows: (rows) => `Filas visibles: ${rows}`,
  sortDescending: 'Orden descendente',
  sortClear: 'Quitar orden',
  hideColumn: 'Ocultar columna',
  showAllColumns: 'Mostrar todas las columnas',
  copy: 'Copiar',
  columnMenu: (header) => `Menú de la columna ${header}`,
  cellMenu: 'Menú de la celda',
  statusRows: (shown, total) =>
    shown === total
      ? `Filas: ${number(total, 'es')}`
      : `Filas: ${number(shown, 'es')} de ${number(total, 'es')}`,
  statusSelected: (count) => `Seleccionadas: ${number(count, 'es')}`,
  statusAggregates: (header, sum, average) =>
    `${header}: suma ${number(sum, 'es')}, promedio ${number(average, 'es')}`,
  validationSummary: 'Resumen de validación',
  validationCounts: (errors, warnings) =>
    `${errors} ${errors === 1 ? 'error' : 'errores'}, ${warnings} ${warnings === 1 ? 'advertencia' : 'advertencias'}`,
  validationNone: 'Sin errores de validación',
  validationIssue: (rowId, header, message) =>
    `Fila ${rowId}${header ? `, ${header}` : ''}: ${message}`,
  validationError: 'Error',
  validationWarning: 'Advertencia',
  changesLabel: 'Cambios pendientes',
  changesCount: (count) => `Cambios: ${count}`,
  undo: 'Deshacer',
  redo: 'Rehacer',
  save: 'Guardar',
  cancel: 'Cancelar',
  saveProgress: (done, total) => `Guardando ${done} de ${total}`,
  discardAll: 'Descartar todo',
  editLabel: (header) => `Editar ${header}`,
  editRowLabel: 'Editar',
  addRowLabel: 'Agregar fila',
  deleteRowsLabel: 'Eliminar filas',
  pasteLabel: (cells) => `Pegar ${cells} celdas`,
  pasteType: (header, type) =>
    `${header} debe ser ${type === 'number' ? 'un número' : 'true o false'}`,
  pasteSummary: (valid, invalid) =>
    `Pegado: ${valid} celdas válidas, ${invalid} no válidas`,
  pasteValid: 'Aplicar las válidas',
  pasteAll: 'Aplicar todo y marcar errores',
  saveFailed: (rows, reason) => `Filas sin guardar: ${rows}. ${reason}`,
  retry: 'Reintentar',
  serverLoading: 'Cargando filas…',
  serverError: 'No se pudieron cargar las filas.',
  serverMore: 'Cargando más filas…',
  rangeCells: 'Celdas',
  rangeSum: 'Suma',
  rangeMin: 'Mín',
  rangeMax: 'Máx',
  rangeAverage: 'Promedio',
  discardFailed: 'Descartar los cambios fallidos',
  conflictCount: (rows) => `Filas en conflicto: ${rows}`,
  conflictReview: 'Revisar conflicto',
  conflictTitle: (rowId) => `Otra persona cambió la fila ${rowId}`,
  conflictDeleted: (rowId) => `Otra persona eliminó la fila ${rowId}`,
  conflictMerged: 'combinado automáticamente',
  conflictBase: 'antes',
  conflictMine: 'Mío',
  conflictTheirs: 'Del otro',
  conflictResolve: 'Resolver',
  conflictRecreate: 'Crearla de nuevo',
  conflictDiscard: 'Descartar mis cambios',
  historyLabel: 'Historial',
  saved: 'guardado',
  unsaved: 'sin guardar',
  logLabel: 'Registro de transacciones',
  logExport: 'Exportar JSON',
  panelColumns: 'Columnas',
  panelFilters: 'Filtros',
  panelPivot: 'Pivote',
  pivotRole: 'Uso en el pivote',
  pivotNone: 'Sin usar',
  pivotRows: 'Grupo de filas',
  pivotColumns: 'Etiqueta de columna',
  pivotValues: 'Valor',
  pivotAggregate: 'Agregación',
  sideBarLabel: 'Paneles de herramientas',
  resizePanel: 'Cambiar el ancho del panel',
  selectAllColumns: 'Todas las columnas',
  searchColumns: 'Buscar columnas',
  moveUp: 'Subir',
  moveDown: 'Bajar',
  groupBy: 'Agrupar por',
  rowGroups: 'Grupos de filas',
  rowGroupsEmpty: 'Sin grupos',
  removeGroup: (header) => `Dejar de agrupar por ${header}`,
  clearFilters: 'Quitar todos los filtros',
  filterActive: 'activo',
  filtersActiveOnly: 'Solo filtros activos',
  filterColumn: (header) => `Filtrar ${header}`,
  paletteLabel: 'Paleta de comandos',
  palettePlaceholder: 'Escribe un comando',
  paletteEmpty: 'No se encontraron comandos',
  paletteRecent: 'Reciente',
  cmdShow: (header) => `Mostrar ${header}`,
  cmdHide: (header) => `Ocultar ${header}`,
  cmdGoTo: (header) => `Ir a ${header}`,
  cmdSortAsc: (header) => `Ordenar ${header} ascendente`,
  cmdSortDesc: (header) => `Ordenar ${header} descendente`,
  cmdOpenPanel: (label) => `Abrir panel: ${label}`,
  cmdClosePanel: 'Cerrar panel',
  catColumns: 'Columnas',
  catSort: 'Orden',
  catFilter: 'Filtro',
  catView: 'Vista',
  catPanels: 'Paneles',
  catExport: 'Exportar',
  catCustom: 'Comandos',
  exportLabel: 'Exportar',
  exportCopy: 'Copiar al portapapeles',
  exportScopeAll: 'Todas las filas',
  exportScopeFiltered: 'Filas filtradas',
  exportScopeSelected: 'Filas seleccionadas',
  back: 'Atrás',
};

/** Renderer texts in Spanish; English ones are the renderer's own defaults. */
const spanishView: Partial<GridViewTexts> = {
  empty: 'No hay filas para mostrar',
  disposed: 'Esta instancia de la tabla fue liberada.',
  renderError: 'No se pudo dibujar la tabla.',
  noRows: 'Sin filas',
  range: (first, last, total) => `Filas ${first}–${last} de ${total}`,
  pinnedTop: 'Filas fijadas arriba',
  pinnedBottom: 'Filas fijadas abajo',
  editableHeader: (header) => `${header} (editable)`,
  editorLabel: (header, rowId) => `${header}, fila ${rowId}`,
  hintEdit: [
    { key: 'Doble clic' },
    ', ',
    { key: 'Enter' },
    ' o ',
    { key: 'F2' },
    ' para editar',
  ],
  hintSelect: [{ key: 'Espacio' }, ' selecciona'],
  hintMove: [{ key: 'Flechas' }, ' para moverse'],
  hintSort: ['clic en un encabezado para ordenar'],
  filterLabel: (header) => `Filtrar ${header}`,
  pagerLabel: 'Paginación',
  pagerFirst: 'Primera',
  pagerPrevious: 'Anterior',
  pagerNext: 'Siguiente',
  pagerLast: 'Última',
  pagerButton: (name) =>
    name === 'Anterior' || name === 'Siguiente'
      ? `Página ${name.toLowerCase()}`
      : `${name} página`,
  pagerStatus: ({ pageIndex, pageCount }) =>
    `Página ${pageIndex + 1} de ${pageCount}`,
};

const catalogs: Record<
  string,
  { grid: WarGridTexts; view: Partial<GridViewTexts> }
> = {
  en: { grid: english, view: {} },
  es: { grid: spanish, view: spanishView },
};

/** The built-in texts of a language tag; unknown languages read in English. */
export function warGridTexts(locale: string | undefined): {
  readonly grid: WarGridTexts;
  readonly view: Partial<GridViewTexts>;
} {
  const language = locale?.split(/[-_]/)[0]?.toLowerCase() ?? 'en';
  return Object.hasOwn(catalogs, language)
    ? catalogs[language]!
    : catalogs['en']!;
}
