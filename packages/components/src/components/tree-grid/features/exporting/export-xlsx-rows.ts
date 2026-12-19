import { treeText } from '../../tree-io-core.js';
import type {
  TreeXlsxCell,
  TreeXlsxRow,
  TreeXlsxStyle,
} from '../../tree-io-core.js';
import type { Col, TreeExportOptions, TreeExportRow } from '../../tree-io.js';
import type { ExportBuild } from './export-types.js';

/** Builds the bold header row of the sheet. */
export function xlsxHeaderRow(
  o: TreeExportOptions,
  b: ExportBuild,
): TreeXlsxRow {
  return {
    cells: b.headers.map((h) => ({
      v: h,
      t: 's',
      style: o.excelHeaderStyle ?? { bold: true },
    })),
  };
}

/** Picks the Excel cell type and number format of a value. */
function xlsxCellKind(
  col: Col,
  v: unknown,
  o: TreeExportOptions,
  style: TreeXlsxStyle,
): { t: TreeXlsxCell['t']; v: unknown } {
  let t: TreeXlsxCell['t'];
  const type = col.def.excelType;
  if (v instanceof Date) {
    t = 'd';
    style.numFmt ??= o.excelDateFormat ?? 'yyyy-mm-dd';
  } else if (typeof v === 'number') t = Number.isFinite(v) ? 'n' : 's';
  else if (typeof v === 'boolean') t = 'b';
  else t = 's';
  if (type === 'string') t = 's';
  if (
    type === 'number' &&
    typeof v === 'string' &&
    v.trim() !== '' &&
    !Number.isNaN(Number(v))
  ) {
    t = 'n';
    v = Number(v);
  }
  if (typeof v === 'number' && !Number.isFinite(v)) v = null;
  return { t, v };
}

/** Builds the Excel cell of one value, using the group aggregate if any. */
function xlsxDataCell(
  b: ExportBuild,
  i: number,
  ci: number,
  kind: { t: TreeXlsxCell['t']; v: unknown },
  style: TreeXlsxStyle,
  toText: (v: unknown) => string,
): TreeXlsxCell {
  const { t, v } = kind;
  const pa = b.parentAgg.get(`${i}:${ci}`);
  if (pa?.formula) return { v: pa.formula, t: 'f', cached: pa.value, style };
  if (pa)
    return {
      v: pa.value,
      t: typeof pa.value === 'number' ? 'n' : 's',
      style,
    };
  return {
    v: t === 's' && v !== null && typeof v !== 'string' ? toText(v) : v,
    t,
    style,
  } as TreeXlsxCell;
}

/** Builds one data cell with its style, indent and tracked width. */
function xlsxCell(
  o: TreeExportOptions,
  b: ExportBuild,
  r: TreeExportRow,
  i: number,
  ci: number,
  widths: number[],
  toText: (v: unknown) => string,
): TreeXlsxCell {
  const col = b.cols[ci]!;
  const style: TreeXlsxStyle = {};
  if (col.def.excelNumberFormat) style.numFmt = col.def.excelNumberFormat;
  const kind = xlsxCellKind(col, b.values[i]![ci], o, style);
  const cell = xlsxDataCell(b, i, ci, kind, style, toText);
  if (ci === b.treeIdx && o.excelIndentTreeColumn) style.indent = r.level;
  else if (ci === b.treeIdx && b.indent && !o.excelIndentTreeColumn)
    cell.v =
      typeof cell.v === 'string'
        ? b.indentStr.repeat(r.level) + cell.v
        : cell.v;
  if (!Object.keys(style).length) delete cell.style;
  const len = treeText(cell.v).length;
  widths[b.lead.length + ci] = Math.max(widths[b.lead.length + ci] ?? 0, len);
  return cell;
}

/** Sets the outline level, hidden and collapsed flags of a row. */
function applyXlsxOutline(
  o: TreeExportOptions,
  b: ExportBuild,
  r: TreeExportRow,
  i: number,
  row: TreeXlsxRow,
  expanded: Map<string, boolean>,
): void {
  row.outline = Math.min(r.level, Math.min(7, o.excelMaxOutlineLevel ?? 7));
  if (!o.excelOutlineMirrorCollapse) return;
  let hidden = false;
  for (let p = r.node.parent; p; p = p.parent)
    if (b.rows.some((x) => x.id === p.id) && !expanded.get(p.id)) hidden = true;
  row.hidden = hidden;
  if (b.lastDesc(i) > i && !expanded.get(r.id)) row.collapsed = true;
}

/** Builds one data row of the sheet, with its style and outline. */
export function xlsxDataRow(
  o: TreeExportOptions,
  b: ExportBuild,
  r: TreeExportRow,
  i: number,
  ctx: {
    widths: number[];
    expanded: Map<string, boolean>;
    outline: boolean;
    toText: (v: unknown) => string;
  },
): TreeXlsxRow {
  const { widths } = ctx;
  const cells: TreeXlsxCell[] = b.leadVals.map((f, k) => {
    const v = f(r);
    widths[k] = Math.max(widths[k] ?? 0, String(v).length);
    return { v, t: typeof v === 'number' ? 'n' : 's' };
  });
  b.values[i]!.forEach((_, ci) =>
    cells.push(xlsxCell(o, b, r, i, ci, widths, ctx.toText)),
  );
  const rs = o.excelRowStyle?.(r.node.row, r.level);
  const row: TreeXlsxRow = { cells, ...(rs ? { style: rs } : {}) };
  if (ctx.outline) applyXlsxOutline(o, b, r, i, row, ctx.expanded);
  return row;
}

/** Builds the bold grand total row of the sheet. */
export function xlsxTotalRow(b: ExportBuild): TreeXlsxRow | undefined {
  const tot = b.total;
  if (!tot) return undefined;
  const cells: TreeXlsxCell[] = [
    ...new Array<TreeXlsxCell>(b.lead.length).fill({ v: '', t: 's' }),
    ...b.cols.map((_, ci): TreeXlsxCell => {
      const c = tot.cells[ci];
      if (!c) return { v: '', t: 's' };
      const style = { bold: true };
      return c.formula
        ? { v: c.formula, t: 'f', cached: c.value, style }
        : { v: c.value, t: typeof c.value === 'number' ? 'n' : 's', style };
    }),
  ];
  cells[b.lead.length + b.treeIdx] = {
    v: tot.caption,
    t: 's',
    style: { bold: true },
  };
  return { cells };
}
