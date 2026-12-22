/* A chart's data table as a CSV or XLSX download. Loaded on the first export. */
import { toCsv } from '../bar-chart/bar-chart-serialize.js';
import { fileName } from '../bar-chart/bar-chart-export.js';
import { createDownload } from '../bar-chart/bar-chart-export-save.js';
import {
  getExportHeader,
  getExportRows,
} from '../bar-chart/bar-chart-feature-load.js';
import type { BarChartHost } from '../bar-chart/bar-chart-host.js';
import type { WarBarChartRow } from '../bar-chart/bar-chart-types.js';
import type { LineChartHost } from '../line-chart/line-chart-host.js';
import type { WarTableExportOptions } from '../../base/war-table-export-element.js';

const XLSX_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/u;

type Format = 'csv' | 'xlsx';

interface TableData {
  readonly header: readonly string[];
  readonly rows: readonly Pick<WarBarChartRow, 'category' | 'values'>[];
}

/** The table as workbook bytes: numbers stay numbers, ISO categories become dates. */
async function createWorkbook(table: TableData) {
  const { createXlsxExport } = await import(
    '@warlockcode/warui-core/grid/xlsx-export'
  );
  type Row = TableData['rows'][number];
  const rows = [...table.rows];
  const isDated =
    rows.length > 0 && rows.every((row) => ISO_DATE.test(row.category));
  const columns = table.header.map((header, index) => ({
    id: String(index),
    header,
    ...(index === 0 &&
      isDated && {
        exportType: 'date' as const,
        exportNumberFormat: 'yyyy-mm-dd',
      }),
  }));
  return createXlsxExport<Row>(
    {
      getColumns: () => columns,
      getCellValue: (row, id) =>
        id === '0' ? row.category : row.values[Number(id) - 1],
      getVisibleRows: () => rows,
    },
    { format: 'xlsx' },
    () => undefined,
    () => undefined,
  );
}

/** Downloads a data table as CSV or XLSX. */
export async function createTableDownload(
  table: TableData,
  format: Format,
  title: string,
  options: WarTableExportOptions = {},
): Promise<boolean> {
  const name = fileName(
    { fileName: options.fileName ?? '{title}-{date}' },
    title || 'chart',
    format,
  );
  const blob =
    format === 'csv'
      ? new Blob([toCsv(table.header, [...table.rows] as WarBarChartRow[], {
          bom: options.bom === true,
        })], { type: 'text/csv;charset=utf-8' })
      : new Blob([(await createWorkbook(table)).bytes], { type: XLSX_TYPE });
  createDownload(blob, name);
  return true;
}

/** `exportCsv()` and `exportXlsx()` of the chart-kit charts. */
export function createChartDownload(
  element: object,
  format: Format,
  options: WarTableExportOptions = {},
): Promise<boolean> {
  // The base class calls this; the members it reads live in its subclass.
  const chart = element as {
    getTableData(): TableData;
    readonly heading: string;
    readonly exportName: string;
  };
  return createTableDownload(chart.getTableData(), format, chart.heading, {
    ...options,
    fileName: options.fileName ?? chart.exportName,
  });
}

/** `exportCsv()` and `exportXlsx()` of the line chart: the visible series. */
export function createLineDownload(
  element: object,
  format: Format,
  options?: WarTableExportOptions,
): Promise<boolean> {
  const chart = element as LineChartHost & { readonly label: string };
  const series = chart.resolved.series.filter((entry) => entry.visible);
  const table = {
    header: [
      chart.localize.message('lineChartCategory'),
      ...series.map((entry) => entry.name),
    ],
    rows: chart.resolved.categories.map((category, index) => ({
      category,
      values: series.map((entry) => entry.points[index]?.value ?? null),
    })),
  };
  return createTableDownload(table, format, chart.label, options);
}

/** `exportCsv()` and `exportXlsx()` of the bar chart. */
export function createBarDownload(
  chart: BarChartHost,
  format: Format,
  options?: WarTableExportOptions,
): Promise<boolean> {
  const table = { header: getExportHeader(chart), rows: getExportRows(chart) };
  return createTableDownload(table, format, chart.label, options);
}
