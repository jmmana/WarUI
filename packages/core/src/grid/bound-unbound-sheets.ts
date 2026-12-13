export interface WarGridWorkbookSheet {
  readonly id: string;
  readonly kind: 'bound' | 'unbound';
  readonly dataSource?: string;
  readonly size: { rows: number; columns: number };
  readonly cells?: Readonly<Record<string, unknown>>;
}

/** Converts a bound sheet to unbound by freezing its current values; unbound sheets keep a fixed size. */
export function convertGridSheet(
  sheet: WarGridWorkbookSheet,
  to: 'bound' | 'unbound',
  snapshot?: Readonly<Record<string, unknown>>,
  dataSource?: string,
): WarGridWorkbookSheet {
  if (sheet.kind === to) return sheet;
  if (to === 'unbound')
    return {
      id: sheet.id,
      kind: 'unbound',
      size: sheet.size,
      cells: { ...snapshot },
    };
  if (!dataSource) throw new Error('A bound sheet needs a data source');
  return { id: sheet.id, kind: 'bound', dataSource, size: sheet.size };
}

/** Whether a cell address like B3 fits inside an unbound sheet. */
export function isGridCellInSheet(
  sheet: WarGridWorkbookSheet,
  address: string,
): boolean {
  const m = /^([A-Z]+)(\d+)$/.exec(address);
  if (!m) return false;
  const col = [...(m[1] ?? '')].reduce(
    (n, c) => n * 26 + c.charCodeAt(0) - 64,
    0,
  );
  const row = Number(m[2]);
  return (
    col >= 1 && row >= 1 && col <= sheet.size.columns && row <= sheet.size.rows
  );
}
