/** Sizes, hidden rows and columns, frozen panes and merges of a worksheet. */
import { getChild, getChildren, type XmlNode } from '../../ooxml/xml-tree.js';
import { indexToColumnLetters, maxSheetColumns } from '../address.js';
import type { WarSheetData } from '../model.js';
import type { UnsupportedReport } from './report.js';

const on = (value: string | undefined): boolean =>
  value === '1' || value === 'true';

/** Pixels per character of column width, and points per pixel of height. */
export const COLUMN_UNIT = 7;
export const POINTS_PER_PIXEL = 0.75;

/** A `col` element may cover thousands of columns; this many are read. */
const MAX_SPAN = 512;

export function readColumns(
  root: XmlNode,
  sheet: string,
  used: number,
  report: UnsupportedReport,
): Pick<WarSheetData, 'columnWidths' | 'hiddenColumns'> {
  const widths: Record<string, number> = {};
  const hidden: string[] = [];
  for (const node of getChildren(getChild(root, 'cols'), 'col')) {
    const a = node.attributes;
    if (Number(a['style'] ?? 0) > 0) report.add('columnStyle', sheet);
    if (on(a['collapsed']) || a['outlineLevel']) report.add('outline', sheet);
    if (!on(a['customWidth']) && !on(a['hidden'])) continue;
    const first = Math.max(Number(a['min']) - 1, 0);
    let last = Math.min(Number(a['max']), maxSheetColumns) - 1;
    if (last - first >= MAX_SPAN) last = Math.min(last, Math.max(used, first));
    const width = Math.round(Number(a['width'] ?? 0) * COLUMN_UNIT);
    for (let i = first; i <= last; i++) {
      if (on(a['customWidth']) && width > 0)
        widths[indexToColumnLetters(i)] = width;
      if (on(a['hidden'])) hidden.push(indexToColumnLetters(i));
    }
  }
  return {
    ...(Object.keys(widths).length && { columnWidths: widths }),
    ...(hidden.length && { hiddenColumns: hidden }),
  };
}

export function readView(
  root: XmlNode,
  sheet: string,
  report: UnsupportedReport,
): { frozenRows?: number; frozenColumns?: number; active: boolean } {
  const view = getChild(getChild(root, 'sheetViews'), 'sheetView');
  const pane = getChild(view, 'pane')?.attributes;
  const active = on(view?.attributes['tabSelected']);
  if (!pane) return { active };
  if (!pane['state']?.startsWith('frozen')) {
    report.add('splitPane', sheet);
    return { active };
  }
  const rows = Number(pane['ySplit'] ?? 0);
  const columns = Number(pane['xSplit'] ?? 0);
  return {
    active,
    ...(rows > 0 && { frozenRows: rows }),
    ...(columns > 0 && { frozenColumns: columns }),
  };
}

export const readMerges = (root: XmlNode): string[] =>
  getChildren(getChild(root, 'mergeCells'), 'mergeCell')
    .map((m) => m.attributes['ref'] ?? '')
    .filter(Boolean);

/** Lists what the sheet part holds beyond cells, layout and rules. */
export function reportSheetExtras(
  root: XmlNode,
  sheet: string,
  report: UnsupportedReport,
): void {
  const has = (name: string) => !!getChild(root, name);
  if (has('hyperlinks')) report.add('hyperlinks', sheet);
  if (has('headerFooter') || has('pageSetup') || has('rowBreaks'))
    report.add('printSettings', sheet);
  if (getChild(getChild(root, 'sheetPr'), 'tabColor'))
    report.add('sheetColor', sheet);
  const extensions = getChildren(getChild(root, 'extLst'), 'ext');
  const inside = (part: string) =>
    extensions.some((e) => e.children.some((c) => c.name === part));
  if (inside('conditionalFormattings')) report.add('conditionalFormat', sheet);
  if (inside('dataValidations')) report.add('validation', sheet);
}
