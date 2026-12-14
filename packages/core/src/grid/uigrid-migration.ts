export interface WarGridMigrationReport {
  readonly options: Record<string, unknown>;
  readonly mapped: readonly string[];
  readonly unsupported: readonly string[];
}

const MAP: Readonly<Record<string, string>> = {
  data: 'rowData',
  columnDefs: 'columns',
  enableSorting: 'sortable',
  enableFiltering: 'filterable',
  enableColumnResizing: 'resizable',
  enableRowSelection: 'rowSelection',
  paginationPageSize: 'pageSize',
};

/** Converts UI-Grid gridOptions to WarGrid options with a report of unsupported keys. */
export function migrateFromUiGrid(
  uiGridOptions: Record<string, unknown>,
): WarGridMigrationReport {
  const options: Record<string, unknown> = {};
  const mapped: string[] = [];
  const unsupported: string[] = [];
  for (const [k, v] of Object.entries(uiGridOptions)) {
    const to = MAP[k];
    if (to) {
      options[to] = v;
      mapped.push(`${k} -> ${to}`);
    } else unsupported.push(k);
  }
  return { options, mapped, unsupported };
}
