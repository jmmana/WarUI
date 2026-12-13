export type GridDataTableType =
  'Int32' | 'Decimal' | 'Double' | 'String' | 'Boolean' | 'DateTime';

export interface GridDataTableColumn {
  readonly name: string;
  readonly dataType: GridDataTableType;
}

export interface GridDataTableRow {
  readonly state: 'Added' | 'Modified' | 'Unchanged' | 'Deleted';
  readonly values: readonly unknown[];
}

export interface GridDataTable {
  readonly columns: readonly GridDataTableColumn[];
  readonly rows: readonly GridDataTableRow[];
}

const kind: Record<GridDataTableType, 'number' | 'text' | 'boolean' | 'date'> =
  {
    Int32: 'number',
    Decimal: 'number',
    Double: 'number',
    String: 'text',
    Boolean: 'boolean',
    DateTime: 'date',
  };

/** Renders columns and rows straight from an ADO.NET style DataTable: deleted rows are skipped and DBNull becomes null. */
export function gridBindDataTable(table: GridDataTable): {
  columns: { id: string; field: string; header: string; type: string }[];
  rowData: Record<string, unknown>[];
} {
  const columns = table.columns.map((c) => ({
    id: c.name,
    field: c.name,
    header: c.name,
    type: kind[c.dataType],
  }));
  const rowData = table.rows
    .filter((r) => r.state !== 'Deleted')
    .map((r) => {
      const out: Record<string, unknown> = {};
      table.columns.forEach((c, i) => {
        const v = r.values[i];
        out[c.name] = v === undefined || v === '<DBNull>' ? null : v;
      });
      return out;
    });
  return { columns, rowData };
}
