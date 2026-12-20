import type { PivotAxisNode } from './pivot-engine.js';
import type { PivotViewOptions, PivotRowLine, PivotHeaderCell } from './pivot-view-types.js';
import { headerColumns, fill, columnOf, formAt, subtotalsFor } from './pivot-view-columns.js';
import { mergeCells } from './pivot-view-merge.js';

/** Header cell that labels one member at a level. */
function labelCell(node: PivotAxisNode, level: number): PivotHeaderCell {
  return {
    node,
    text: node.label,
    rowspan: 1,
    colspan: 1,
    depth: level,
    toggle: node.children.length > 0,
    blank: false,
  };
}

/** Builds one row line for a member, or a subtotal line when `totalLabel` is set. */
function buildLine(
  o: PivotViewOptions,
  cols: number,
  node: PivotAxisNode,
  kind: PivotRowLine['kind'],
  ancestors: PivotAxisNode[],
  totalLabel?: string,
): PivotRowLine {
  const level = node.depth - 1;
  const cells = fill(cols);
  const trail: (PivotAxisNode | undefined)[] = Array.from(
    { length: cols },
    () => undefined,
  );
  const chain = [...ancestors, node];
  const own = totalLabel === undefined ? chain : ancestors;
  // levels that stay on the same column as the previous compact one overwrite it
  own.forEach((n, lv) => {
    const col = columnOf(o, lv);
    const form = formAt(o, lv);
    const isSelf = n === node && totalLabel === undefined;
    if (form === 'outline' && !isSelf && !o.repeatLabels) return;
    if (form === 'compact' && !isSelf) return;
    cells[col] = labelCell(n, lv);
    trail[col] = n;
  });
  if (totalLabel !== undefined) {
    const col = Math.min(cols - 1, columnOf(o, level));
    cells[col] = {
      node,
      text: totalLabel,
      rowspan: 1,
      colspan: cols - col,
      depth: level,
      toggle: false,
      blank: false,
    };
  }
  return { node, kind, values: kind !== 'parent', cells, trail, depth: level };
}

/** Builds the grand total line. */
function buildGrandLine(
  tree: PivotAxisNode,
  o: PivotViewOptions,
  cols: number,
): PivotRowLine {
  const cells = fill(cols);
  cells[0] = {
    node: tree,
    text: o.rowFields.length > 0 ? o.grandLabel : 'Total',
    rowspan: 1,
    colspan: cols,
    depth: 0,
    toggle: false,
    blank: false,
  };
  return { node: tree, kind: 'grand', values: true, cells, trail: [], depth: 0 };
}

/** Pushes the lines of an expanded member and its subtotal, by layout form. */
function pushExpandedLines(
  o: PivotViewOptions,
  cols: number,
  lines: PivotRowLine[],
  c: PivotAxisNode,
  ancestors: PivotAxisNode[],
) {
  const line = (
    kind: PivotRowLine['kind'],
    label?: string,
  ) => buildLine(o, cols, c, kind, [...ancestors], label);
  const place = subtotalsFor(o, c.depth - 1);
  const totalText = o.subtotalLabel.replace('{label}', c.label);
  if (formAt(o, c.depth - 1) === 'tabular') {
    if (place === 'top') lines.push(line('subtotal', totalText));
    walkRows(o, cols, lines, c, [...ancestors, c]);
    if (place === 'bottom') lines.push(line('subtotal', totalText));
  } else if (place === 'top') {
    lines.push(line('subtotal'));
    walkRows(o, cols, lines, c, [...ancestors, c]);
  } else if (place === 'none') {
    lines.push(line('parent'));
    walkRows(o, cols, lines, c, [...ancestors, c]);
  } else {
    lines.push(line('parent'));
    walkRows(o, cols, lines, c, [...ancestors, c]);
    lines.push(line('subtotal', totalText));
  }
}

/** Walks the members below a node and collects their row lines. */
function walkRows(
  o: PivotViewOptions,
  cols: number,
  lines: PivotRowLine[],
  n: PivotAxisNode,
  ancestors: PivotAxisNode[],
): void {
  for (const c of n.children) {
    if (o.isEmpty?.(c)) continue;
    if (c.children.length === 0 || !o.isExpanded(c.path))
      lines.push(buildLine(o, cols, c, 'leaf', ancestors));
    else pushExpandedLines(o, cols, lines, c, ancestors);
  }
}

/** One cell of the row header area. */
export function buildRowLines(
  tree: PivotAxisNode,
  o: PivotViewOptions,
): PivotRowLine[] {
  const cols = headerColumns(o);
  const lines: PivotRowLine[] = [];
  if (o.grandTotal === 'top') lines.push(buildGrandLine(tree, o, cols));
  walkRows(o, cols, lines, tree, []);
  if (o.grandTotal === 'bottom') lines.push(buildGrandLine(tree, o, cols));
  mergeCells(lines, o, cols);
  return lines;
}
