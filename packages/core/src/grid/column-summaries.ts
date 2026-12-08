/** GRID-A07-F18: footer cells with built-in aggregates or custom templates. */
import { aggregateGroup, type GridAggregator } from './aggregation.js';

export interface FooterRendererProps<TRow> {
  readonly rows: readonly TRow[];
  readonly column: SummaryColumn<TRow>;
  readonly aggregates: Readonly<Record<GridAggregator, number | undefined>>;
  readonly api: unknown;
}

export interface SummaryColumn<TRow> {
  readonly id: string;
  readonly footerAggregate?: GridAggregator;
  readonly footerRenderer?: (props: FooterRendererProps<TRow>) => string;
  readonly footerLabel?: string;
  readonly valueGetter?: (row: TRow) => unknown;
  readonly valueFormatter?: (value: unknown, row: TRow) => string;
  /** `all` ignores filters. Defaults to the footer-wide scope. */
  readonly footerScope?: 'visible' | 'all';
}

export interface ColumnSummariesOptions<TRow> {
  readonly columns: readonly SummaryColumn<TRow>[];
  readonly getRows: () => readonly TRow[];
  readonly getAllRows?: () => readonly TRow[];
  readonly footerScope?: 'visible' | 'all';
  readonly api?: unknown;
}

const kinds: readonly GridAggregator[] = ['sum', 'avg', 'min', 'max', 'count'];

export function createColumnSummaries<TRow extends object>(
  options: ColumnSummariesOptions<TRow>,
) {
  const cache = new Map<string, { rows: readonly TRow[]; value: string }>();
  const text = (column: SummaryColumn<TRow>): string => {
    const scope = column.footerScope ?? options.footerScope ?? 'visible';
    const rows =
      scope === 'all' && options.getAllRows
        ? options.getAllRows()
        : options.getRows();
    // Recompute only when the row array changes: O(n) once per data change.
    const hit = cache.get(column.id);
    if (hit && hit.rows === rows) return hit.value;
    const value = (row: TRow) =>
      column.valueGetter
        ? column.valueGetter(row)
        : (row as Record<string, unknown>)[column.id];
    const computed = new Map<GridAggregator, number | undefined>();
    const compute = (kind: GridAggregator) => {
      if (!computed.has(kind))
        computed.set(kind, aggregateGroup(rows, kind, value));
      return computed.get(kind);
    };
    let result = column.footerLabel ?? '';
    if (column.footerRenderer) {
      const aggregates = {} as Record<GridAggregator, number | undefined>;
      for (const kind of kinds)
        Object.defineProperty(aggregates, kind, {
          enumerable: true,
          get: () => compute(kind),
        });
      result = column.footerRenderer({
        rows,
        column,
        aggregates,
        api: options.api,
      });
    } else if (column.footerAggregate) {
      const total = compute(column.footerAggregate);
      const formatted =
        total === undefined
          ? '—'
          : column.footerAggregate !== 'count' && column.valueFormatter
            ? column.valueFormatter(total, rows[0] as TRow)
            : String(Math.round(total * 100) / 100);
      result = column.footerLabel
        ? `${column.footerLabel} ${formatted}`
        : formatted;
    }
    cache.set(column.id, { rows, value: result });
    return result;
  };
  return {
    text(columnId: string): string {
      const column = options.columns.find((item) => item.id === columnId);
      return column ? text(column) : '';
    },
    /** A row object keyed by column id, ready to pin at the bottom. */
    row(): Record<string, string> {
      return Object.fromEntries(
        options.columns.map((column) => [column.id, text(column)]),
      );
    },
    invalidate: () => cache.clear(),
  };
}
