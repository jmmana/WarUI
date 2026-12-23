/** `exportCSV()` of `war-bar-chart`: locale numbers, delimiter and translated headers. */
import { toCsv } from './bar-chart-serialize.js';
import type {
  WarBarChartCsvOptions,
  WarBarChartExport,
  WarBarChartRow,
} from './bar-chart-types.js';

interface LocaleCsvInput {
  readonly locale: string | undefined;
  readonly header: string[];
  readonly rows: WarBarChartRow[];
  readonly exportOptions: WarBarChartExport | undefined;
  /** Looks a message up in the chart catalog. */
  readonly text: (key: string) => string;
}

/** The delimiter asked for; `auto` avoids the locale decimal separator. */
function getDelimiter(
  input: LocaleCsvInput,
  wanted: string,
): string {
  if (wanted === 'tab') return '\t';
  if (wanted !== 'auto') return wanted;
  const decimal = new Intl.NumberFormat(input.locale)
    .formatToParts(1.5)
    .find((part) => part.type === 'decimal')?.value;
  if (decimal === ',') return ';';
  return input.exportOptions?.delimiter ?? ',';
}

/** CSV with locale numbers, an automatic delimiter and translated headers. */
export function formatLocaleCsv(
  input: LocaleCsvInput,
  options: WarBarChartCsvOptions,
): string {
  const header = options.translateHeaders
    ? input.header.map((name) => {
        const found = input.text(`header.${name}`);
        return found === `header.${name}` ? name : found;
      })
    : input.header;
  const format = new Intl.NumberFormat(input.locale, {
    maximumFractionDigits: 20,
  });
  return toCsv(header, input.rows, {
    ...input.exportOptions,
    delimiter: getDelimiter(input, options.delimiter ?? 'auto'),
    ...(options.localeNumbers
      ? {
          numberFormatter: (value: number) => format.format(value),
          valueFormatter: undefined,
        }
      : {}),
  });
}
