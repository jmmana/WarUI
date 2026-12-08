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
