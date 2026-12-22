/** Locale, direction and message catalogs of `war-bar-chart`. */
import type { WarBarChartMessages } from './bar-chart-types.js';

export const english: WarBarChartMessages = {
  all: 'All',
  back: 'Back',
  breadcrumb: 'Drill path',
  drilled: {
    one: 'Showing {name}, {count} item',
    other: 'Showing {name}, {count} items',
  },
  drilledUp: 'Back to {name}',
  loading: 'Loading',
  loadError: 'Could not load.',
  retry: 'Retry',
  partFailed: 'Part of the chart could not load.',
  scrollbar: 'Visible categories',
  zoomHint: 'Hold Control and scroll to zoom',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  reset: 'Reset zoom',
  previous: 'Previous view',
  next: 'Next view',
  showTable: 'Show data table',
  hideTable: 'Hide data table',
  png: 'PNG',
  svg: 'SVG',
  csv: 'CSV',
  json: 'JSON',
  copy: 'Copy image',
  'copy-data': 'Copy data',
  print: 'Print',
  share: 'Share',
  exported: 'Exported',
  exportFailed: 'Export failed',
  category: 'Category',
  pdf: 'PDF',
  trendUp: 'The values rise over the period.',
  trendDown: 'The values fall over the period.',
  trendFlat: 'The values stay level over the period.',
  total: 'Total',
  stacked: 'Stacked',
  grouped: 'Grouped',
  vertical: 'vertical',
  horizontal: 'horizontal',
  chartSummary:
    '{kind} {direction} bar chart. {categories} categories. Series: {series}. Highest {highest}. Lowest {lowest}.',
  barDescription: '{category}, {series}: {value}',
};

const spanish: WarBarChartMessages = {
  all: 'Todo',
  back: 'Volver',
  breadcrumb: 'Ruta',
  drilled: {
    one: 'Mostrando {name}, {count} elemento',
    other: 'Mostrando {name}, {count} elementos',
  },
  drilledUp: 'Volver a {name}',
  loading: 'Cargando',
  loadError: 'No se pudo cargar.',
  retry: 'Reintentar',
  partFailed: 'No se pudo cargar una parte del gráfico.',
  scrollbar: 'Categorías visibles',
  zoomHint: 'Mantén Control y desplaza para ampliar',
  zoomIn: 'Ampliar',
  zoomOut: 'Reducir',
  reset: 'Restablecer',
  previous: 'Vista anterior',
  next: 'Vista siguiente',
  showTable: 'Ver tabla de datos',
  hideTable: 'Ocultar tabla de datos',
  copy: 'Copiar imagen',
  'copy-data': 'Copiar datos',
  print: 'Imprimir',
  share: 'Compartir',
  exported: 'Exportado',
  exportFailed: 'Falló la exportación',
  category: 'Categoría',
  pdf: 'PDF',
  trendUp: 'Los valores suben durante el periodo.',
  trendDown: 'Los valores bajan durante el periodo.',
  trendFlat: 'Los valores se mantienen estables durante el periodo.',
  total: 'Total',
  stacked: 'apilado',
  grouped: 'agrupado',
  vertical: 'vertical',
  horizontal: 'horizontal',
  chartSummary:
    'Gráfico de barras {direction} {kind}. {categories} categorías. Series: {series}. Máximo {highest}. Mínimo {lowest}.',
  barDescription: '{category}, {series}: {value}',
};

/** Looks `key` up in the exact locale, its language, then English. */
export function translate(
  key: string,
  values: Record<string, unknown>,
  locale: string,
  catalogs: Record<string, WarBarChartMessages> = {},
  overrides: WarBarChartMessages = {},
): string {
  const language = locale.split('-')[0]!;
  const found =
    overrides[key] ??
    catalogs[locale]?.[key] ??
    catalogs[language]?.[key] ??
    (language === 'es' ? spanish[key] : undefined) ??
    english[key] ??
    key;
  const text =
    typeof found === 'string'
      ? found
      : (found[
          new Intl.PluralRules(locale || 'en').select(Number(values.count))
        ] ??
        found.other ??
        key);
  return text.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = values[name];
    return typeof value === 'number'
      ? new Intl.NumberFormat(locale || undefined).format(value)
      : `${(value ?? '') as string}`;
  });
}

/** Accented, padded text that exposes hard-coded strings and tight layouts. */
export function pseudo(text: string): string {
  const accents: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ö',
    u: 'ü',
    c: 'ç',
    n: 'ñ',
  };
  const marked = text.replace(/[aeioucn]/g, (c) => accents[c]!);
  return `[${marked}${'~'.repeat(Math.ceil(text.length / 3))}]`;
}

/** Maps `start` and `end` to `left` and `right` for the reading direction; other values pass through. */
export function physicalSide<T extends string>(
  side: T | 'start' | 'end' | undefined,
  rtl: boolean,
): T | 'left' | 'right' | undefined {
  if (side === 'start') return rtl ? 'right' : 'left';
  if (side === 'end') return rtl ? 'left' : 'right';
  return side;
}

export function isRtl(locale: string): boolean {
  return /^(ar|he|fa|ur|ps|yi)\b/i.test(locale);
}

/** Formats an ISO date category; other text passes through. */
export function dateLabel(
  raw: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  if (!/^\d{4}-\d{2}(-\d{2})?/.test(raw)) return raw;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return new Intl.DateTimeFormat(locale || undefined, {
    timeZone: 'UTC',
    ...options,
  }).format(date);
}
