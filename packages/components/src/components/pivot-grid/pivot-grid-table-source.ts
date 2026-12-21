import { formatCellText } from './pivot-aggregators.js';
import { formatArgb } from './pivot-export.js';
import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridRowKind } from './pivot-export.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridExportOptions } from './pivot-grid-render-types.js';
import { getComputedDir } from './pivot-grid-theme.js';
import { parseColor } from './pivot-rules.js';

type ExportTable = { table: WarPivotGridExportTable; lis: number[] };

/** Reads the header grid and its merged spans from the rendered thead. */
function readHeaderGrid(root: ShadowRoot | null): { headers: string[][]; spans: { r: number; c: number; rs: number; cs: number }[] } {
  const headers: string[][] = [];
  const spans: { r: number; c: number; rs: number; cs: number }[] = [];
  const used: boolean[][] = [];
  const trsH = root ? [...root.querySelectorAll('thead tr')] : [];
  trsH.forEach((tr, r) => {
    headers[r] ??= [];
    used[r] ??= [];
    let c = 0;
    for (const th of tr.querySelectorAll('th')) {
      while (used[r]?.[c]) c++;
      const cs = th.colSpan || 1;
      const rs = th.rowSpan || 1;
      const label = th.textContent?.replace(/[+−]/g, '').trim() ?? '';
      for (let dr = 0; dr < rs; dr++)
        for (let dc = 0; dc < cs; dc++) {
          (headers[r + dr] ??= [])[c + dc] = label;
          (used[r + dr] ??= [])[c + dc] = true;
        }
      if (rs > 1 || cs > 1) spans.push({ r, c, rs, cs });
      c += cs;
    }
  });
  return { headers, spans };
}

/** Builds the row label cells for one rendered body row. */
function readRowLabels(tr: Element, path: readonly string[], kind: WarPivotGridRowKind, labelCols: number): string[] {
  const ths = [...tr.querySelectorAll('th')];
  const thText =
    ths[ths.length - 1]?.textContent?.replace(/[+−]/g, '').trim() ?? '';
  const labels = Array.from({ length: labelCols }, (_u, i) =>
    labelCols === 1
      ? i === 0
        ? (path[path.length - 1] ?? thText)
        : ''
      : (path[i] ?? ''),
  );
  if (kind !== 'value')
    labels[Math.min(labelCols - 1, labelCols === 1 ? 0 : path.length)] = thText;
  return labels;
}

/** Reads the background fills of one body row as ARGB values. */
function readRowFills(tr: Element, count: number): (string | undefined)[] {
  const tds = [...tr.querySelectorAll('td')];
  return Array.from({ length: count }, (_c, i) => {
    const bg = (tds[i] as HTMLElement | undefined)?.style.getPropertyValue('background-color');
    const rgb = bg ? parseColor(bg) : undefined;
    return rgb ? formatArgb(rgb[0], rgb[1], rgb[2]) : undefined;
  });
}

/** Builds one export row from a rendered body row. */
function readExportRow(host: PivotGridHost, tr: Element, li: number, labelCols: number, fills: boolean): WarPivotGridExportRow {
  const line = host.drawn[li] ?? [];
  const dr = host.drawnRows[li];
  const kind: WarPivotGridRowKind =
    dr?.kind === 'grand'
      ? 'grandTotal'
      : dr?.kind === 'subtotal' || dr?.kind === 'parent'
        ? 'subtotal'
        : 'value';
  const path = dr?.path ?? [];
  return {
    labels: readRowLabels(tr, path, kind, labelCols),
    values: line.map((c) =>
      c.raw === null || c.raw === undefined
        ? null
        : typeof c.raw === 'number'
          ? c.raw
          : formatCellText(c.raw),
    ),
    formatted: line.map((c) => c.text),
    kind,
    depth: Math.max(0, path.length - 1),
    path,
    valueIdx: line.map((c) => c.vi),
    fills: fills ? readRowFills(tr, line.length) : [],
  };
}

/** Executes readTable for WarPivotGrid. */
export function handleReadTable(host: PivotGridHost, o: WarPivotGridExportOptions, fills = false,): ExportTable {
  const root = host.shadowRoot;
  const { headers, spans } = readHeaderGrid(root);
  const trs = root ? [...root.querySelectorAll('tbody tr[data-li]')] : [];
  let labelCols = 1;
  for (const tr of trs)
    labelCols = Math.max(labelCols, tr.querySelectorAll('th').length);
  const rows: WarPivotGridExportRow[] = [];
  const lis: number[] = [];
  for (const tr of trs) {
    const li = host.liOf(tr);
    rows.push(readExportRow(host, tr, li, labelCols, fills));
    lis.push(li);
  }
  const width = Math.max(0, ...headers.map((h) => h.length));
  for (const h of headers) for (let i = 0; i < width; i++) h[i] ??= '';
  const firstLine = host.drawn[lis[0] ?? 0] ?? [];
  const table: WarPivotGridExportTable = {
    title: host.exportTitle ?? 'pivot',
    headers,
    spans,
    labelCols,
    rows,
    formats: host.values.map((_v, i) => host.sheetFormat(i)),
    aggregates: host.values.map((v) => String(v.aggregate ?? 'sum')),
    fieldIds: host.values.map((v) => v.id ?? v.field),
    rtl: o.rtl ?? (host.dir === 'rtl' || getComputedDir(host) === 'rtl'),
    locale: o.locale ?? host.resolvedLocale,
    colKinds: firstLine.map((c) => c.kind),
  };
  return { table, lis };
}

/** Cuts the table down to the selected row and column ranges. */
function cutToSelection(host: PivotGridHost, base: ExportTable): WarPivotGridExportTable {
  const { table, lis } = base;
  const r1 = Math.min(...host.ranges.map((g) => g.r1));
  const r2 = Math.max(...host.ranges.map((g) => g.r2));
  const c1 = Math.min(...host.ranges.map((g) => g.c1));
  const c2 = Math.max(...host.ranges.map((g) => g.c2));
  const idx = lis
    .map((li, i) => (li >= r1 && li <= r2 ? i : -1))
    .filter((i) => i >= 0);
  const rows = idx.map((i) => {
    const r = table.rows[i] as WarPivotGridExportRow;
    const cut = <T>(a: readonly T[]) => a.slice(c1, c2 + 1);
    return {
      ...r,
      values: cut(r.values),
      formatted: cut(r.formatted),
      valueIdx: cut(r.valueIdx),
      fills: cut(r.fills ?? []),
    };
  });
  return {
    ...table,
    rows,
    headers: table.headers.map((h) => [
      ...h.slice(0, table.labelCols),
      ...h.slice(table.labelCols + c1, table.labelCols + c2 + 1),
    ]),
    spans: [],
    colKinds: (table.colKinds ?? []).slice(c1, c2 + 1),
  };
}

/** Drops total and subtotal rows and columns the options exclude. */
function dropExcludedTotals(table: WarPivotGridExportTable, o: WarPivotGridExportOptions): WarPivotGridExportTable {
  const rows = table.rows;
  const dropRow = (r: WarPivotGridExportRow) =>
    (r.kind === 'grandTotal' && o.includeTotals === false) ||
    (r.kind === 'subtotal' && o.includeSubtotals === false);
  const kinds = table.colKinds ?? [];
  const dropCol = (c: number) =>
    (kinds[c] === 'grandTotal' && o.includeTotals === false) ||
    (kinds[c] === 'subtotal' && o.includeSubtotals === false);
  const cols = (kinds.length ? kinds : (rows[0]?.values ?? []))
    .map((_k, c) => c)
    .filter((c) => !dropCol(c));
  const all =
    cols.length ===
    (kinds.length ? kinds.length : (rows[0]?.values.length ?? 0));
  const pick = <T>(a: readonly T[]) =>
    all ? [...a] : cols.map((c) => a[c] as T);
  const outRows = rows
    .filter((r) => !dropRow(r))
    .map((r) =>
      all
        ? r
        : {
            ...r,
            values: pick(r.values),
            formatted: pick(r.formatted),
            valueIdx: pick(r.valueIdx),
            fills: pick(r.fills ?? []),
          },
    );
  if (all) return { ...table, rows: outRows };
  return {
    ...table,
    rows: outRows,
    headers: table.headers.map((h) => [
      ...h.slice(0, table.labelCols),
      ...cols.map((c) => h[table.labelCols + c] ?? ''),
    ]),
    spans: [],
    colKinds: pick(kinds),
  };
}

/** Executes shapeTable for WarPivotGrid. */
export function handleShapeTable(host: PivotGridHost, base: ExportTable, o: WarPivotGridExportOptions, scope: string,): WarPivotGridExportTable {
  const table =
    scope === 'selection' && host.ranges.length
      ? cutToSelection(host, base)
      : base.table;
  return dropExcludedTotals(table, o);
}
