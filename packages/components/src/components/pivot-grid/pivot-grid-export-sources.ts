/** What an export reads from the grid and how the file is saved. */
import { formatCellText } from './pivot-aggregators.js';
import type { WarPivotGridExportRow, WarPivotGridExportTable } from './pivot-export.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridExportOptions } from './pivot-grid-render-types.js';

/** The table to export, expanding every group first when asked to. */
export async function formatExportTable(host: PivotGridHost, o: WarPivotGridExportOptions, warnings: string[], fills = false,): Promise<WarPivotGridExportTable> {
  let scope = o.scope ?? 'visible';
  if (scope === 'selection' && !host.ranges.length) {
    const message = 'Nothing is selected; the visible view is exported.';
    warnings.push(message);
    host.emit('export-warning', {
      message,
      scope: 'selection',
      fallback: 'visible',
    });
    scope = 'visible';
  }
  if (scope !== 'expanded')
    return host.shapeTable(host.readTable(o, fills), o, scope);
  const keyOf = (r: WarPivotGridExportRow) =>
    `${r.kind}|${r.path.join('\u0000')}`;
  const visible = new Set(host.readTable(o).table.rows.map(keyOf));
  const saved = {
    depth: host.defaultExpandDepth,
    rows: new Map(host.overrides.rows),
    columns: new Map(host.overrides.columns),
    virt: host.rowVirtualization,
  };
  host.defaultExpandDepth = -1;
  host.overrides = { rows: new Map(), columns: new Map() };
  host.rowVirtualization = false;
  host.requestUpdate();
  await host.updateComplete;
  let base: { table: WarPivotGridExportTable; lis: number[] };
  try {
    base = host.readTable(o, fills);
  } finally {
    host.defaultExpandDepth = saved.depth;
    host.overrides = { rows: saved.rows, columns: saved.columns };
    host.rowVirtualization = saved.virt;
    host.requestUpdate();
    await host.updateComplete;
  }
  for (const r of base.table.rows) r.hidden = !visible.has(keyOf(r));
  return host.shapeTable(base, o, scope);
}

/** Saves a blob through a temporary link; a missing DOM API is ignored. */
export function handleDownload(blob: Blob, name: string): void {
  try {
    if (typeof URL.createObjectURL !== 'function') return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    a.addEventListener('click', (e) => e.stopPropagation());
    a.click();
    setTimeout(() => URL.revokeObjectURL?.(url), 0);
  } catch {
    /* downloads are not available here */
  }
}

/** The layout of the grid as sheet rows. */
export function handleConfigRows(host: PivotGridHost): (string | number | null)[][] {
  return [
    ['Rows', host.rows.join(', ')],
    ['Columns', host.columns.join(', ')],
    [
      'Values',
      host.values
        .map((v) => `${v.aggregate ?? 'sum'}(${v.field})`)
        .join(', '),
    ],
    ['Filters', JSON.stringify(host.getFilterState())],
    ['Exported', new Date().toISOString()],
  ];
}

/** The source records as sheet rows. */
export function handleSourceRows(host: PivotGridHost): (string | number | null)[][] {
  const data = Array.isArray(host.data)
    ? (host.data as Record<string, unknown>[])
    : [];
  const keys = Object.keys(data[0] ?? {});
  return [
    keys,
    ...data.map((d) =>
      keys.map((k) => {
        const v = d[k];
        return typeof v === 'number' ? v : v == null ? null : formatCellText(v);
      }),
    ),
  ];
}

/** The grid steps the export feature runs. */
export function createExportServices(host: PivotGridHost) {
  return {
    emit: (name: string, detail: unknown) => host.emit(name, detail as object),
    exportTable: (
      options: WarPivotGridExportOptions,
      warnings: string[],
      fills?: boolean,
    ) => formatExportTable(host, options, warnings, fills),
    configRows: () => handleConfigRows(host),
    sourceRows: () => handleSourceRows(host),
    download: handleDownload,
  };
}
