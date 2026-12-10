import type { WarChartMessages } from './chart-types.js';

const en: WarChartMessages = {
  chart: 'Chart',
  loading: 'Loading chart',
  empty: 'No data',
  error: 'The chart could not be loaded',
  retry: 'Retry',
  featureLoading: 'Loading the feature',
  featureError: 'The feature could not be loaded',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  resetView: 'Reset view',
  overview: 'Overview of the visible area',
  legend: 'Legend',
  showTable: 'Show data table',
  hideTable: 'Hide data table',
  item: 'Item',
  value: 'Value',
  share: 'Share',
  total: 'Total',
  other: 'Other',
  back: 'Back',
  all: 'All',
  play: 'Play',
  pause: 'Pause',
  frame: 'Period',
  selected: '{label} selected',
  cleared: 'Selection cleared',
  shown: '{label} shown',
  hidden: '{label} hidden',
  previous: 'Previous',
  change: 'Change',
  itemsOne: '{count} item',
  itemsOther: '{count} items',
};

const es: WarChartMessages = {
  chart: 'Gráfico',
  loading: 'Cargando gráfico',
  empty: 'Sin datos',
  error: 'No se pudo cargar el gráfico',
  retry: 'Reintentar',
  featureLoading: 'Cargando la función',
  featureError: 'No se pudo cargar la función',
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  resetView: 'Restablecer vista',
  overview: 'Vista general del área visible',
  legend: 'Leyenda',
  showTable: 'Mostrar tabla de datos',
  hideTable: 'Ocultar tabla de datos',
  item: 'Elemento',
  value: 'Valor',
  share: 'Proporción',
  total: 'Total',
  other: 'Otros',
  back: 'Atrás',
  all: 'Todo',
  play: 'Reproducir',
  pause: 'Pausar',
  frame: 'Periodo',
  selected: '{label} seleccionado',
  cleared: 'Selección borrada',
  shown: '{label} visible',
  hidden: '{label} oculto',
  previous: 'Anterior',
  change: 'Cambio',
  itemsOne: '{count} elemento',
  itemsOther: '{count} elementos',
};

export const warChartLocales: Record<string, Partial<WarChartMessages>> = {
  en,
  es,
};

/** Adds or extends the strings of a locale. */
export function registerChartLocale(
  locale: string,
  messages: Partial<WarChartMessages>,
): void {
  warChartLocales[locale] = { ...warChartLocales[locale], ...messages };
}

export function chartMessages(
  locale: string,
  own?: Partial<WarChartMessages>,
): WarChartMessages {
  return {
    ...en,
    ...warChartLocales[locale.split('-')[0]!],
    ...warChartLocales[locale],
    ...own,
  };
}
