export type WarGridFilterValueSource = 'raw' | 'display' | 'related';

/** Selects the value a filter compares: the raw cell, its formatted text or a related field. */
export function getGridFilterValue<TRow extends Record<string, unknown>>(
  row: TRow,
  field: string,
  source: WarGridFilterValueSource,
  options: {
    format?: (v: unknown) => string;
    relatedField?: string;
    accessor?: (row: TRow) => unknown;
  } = {},
): unknown {
  if (options.accessor) return options.accessor(row);
  if (source === 'display') return (options.format ?? String)(row[field]);
  if (source === 'related')
    return options.relatedField ? row[options.relatedField] : undefined;
  return row[field];
}
