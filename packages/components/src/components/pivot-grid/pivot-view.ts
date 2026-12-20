import { pivotPathKey, type PivotAxisNode } from './pivot-engine.js';

export type WarPivotGridLayoutForm = 'compact' | 'outline' | 'tabular';
export type WarPivotGridTotalPlacement = 'top' | 'bottom' | 'none';
export type WarPivotGridViewMode = 'pivot' | 'flat';
export type WarPivotGridAutoSize = 'none' | 'content' | 'header' | 'both';

/** Per-field layout options. */
export interface WarPivotGridFieldOption {
  layoutForm?: WarPivotGridLayoutForm;
  repeatItemLabels?: boolean;
  subtotals?: WarPivotGridTotalPlacement;
}

export interface PivotViewOptions {
  form: WarPivotGridLayoutForm;
  rowFields: readonly string[];
  fieldOptions: Readonly<Record<string, WarPivotGridFieldOption>>;
  subtotals: WarPivotGridTotalPlacement | undefined;
  grandTotal: WarPivotGridTotalPlacement;
  repeatLabels: boolean;
  mergeCells: boolean;
  subtotalLabel: string;
  grandLabel: string;
  isExpanded: (path: readonly string[]) => boolean;
  /** Suppression predicate: true when the member has no data. */
  isEmpty?: (node: PivotAxisNode) => boolean;
}

/** One cell of the row header area. */
export interface PivotHeaderCell {
  node: PivotAxisNode | undefined;
  text: string;
  /** Rows covered when cells are merged; 0 hides the cell. */
  rowspan: number;
  colspan: number;
  depth: number;
  toggle: boolean;
  blank: boolean;
}

export interface PivotRowLine {
  node: PivotAxisNode;
  /** `parent` rows carry a label but no values. */
  kind: 'leaf' | 'subtotal' | 'parent' | 'grand';
  values: boolean;
  /** Full-height cells, one per row-header column. */
  cells: PivotHeaderCell[];
  /** Ancestor members by column, for merging. */
  trail: (PivotAxisNode | undefined)[];
  depth: number;
}

const fill = (n: number): PivotHeaderCell[] =>
  Array.from({ length: n }, () => ({
    node: undefined,
    text: '',
    rowspan: 1,
    colspan: 1,
    depth: 0,
    toggle: false,
    blank: true,
  }));

/** The form that applies from a given row-field level. */
export function formAt(
  o: PivotViewOptions,
  level: number,
): WarPivotGridLayoutForm {
  const field = o.rowFields[level];
  return (field && o.fieldOptions[field]?.layoutForm) || o.form;
}

/** The header columns the layout renders. */
export function headerColumns(o: PivotViewOptions): number {
  const forms = o.rowFields.map((_f, i) => formAt(o, i));
  if (!forms.length) return 1;
  // each non-compact level gets its own column; adjacent compact levels share one
  let n = 0;
  forms.forEach((f, i) => {
    if (f !== 'compact' || forms[i - 1] !== 'compact') n += 1;
  });
  return Math.max(1, n);
}

function columnOf(o: PivotViewOptions, level: number): number {
  let n = -1;
  for (let i = 0; i <= level; i += 1) {
    const f = formAt(o, i);
    if (f !== 'compact' || formAt(o, i - 1) !== 'compact' || i === 0) n += 1;
  }
  return Math.max(0, n);
}

function subtotalsFor(
  o: PivotViewOptions,
  level: number,
): WarPivotGridTotalPlacement {
  const field = o.rowFields[level];
  const own = field ? o.fieldOptions[field]?.subtotals : undefined;
  if (own) return own;
  if (o.subtotals) return o.subtotals;
  return formAt(o, level) === 'tabular' ? 'bottom' : 'top';
}

/** Builds the displayed row lines for the current expansion state. */
export function buildRowLines(
  tree: PivotAxisNode,
  o: PivotViewOptions,
): PivotRowLine[] {
  const cols = headerColumns(o);
  const lines: PivotRowLine[] = [];
  const hasRows = o.rowFields.length > 0;

  const label = (node: PivotAxisNode, level: number): PivotHeaderCell => ({
    node,
    text: node.label,
    rowspan: 1,
    colspan: 1,
    depth: level,
    toggle: node.children.length > 0,
    blank: false,
  });

  const lineFor = (
    node: PivotAxisNode,
    kind: PivotRowLine['kind'],
    ancestors: PivotAxisNode[],
    totalLabel?: string,
  ): PivotRowLine => {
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
      const cell = label(n, lv);
      cells[col] = cell;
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
    return {
      node,
      kind,
      values: kind !== 'parent',
      cells,
      trail,
      depth: level,
    };
  };

  const walk = (n: PivotAxisNode, ancestors: PivotAxisNode[]): void => {
    for (const c of n.children) {
      if (o.isEmpty?.(c)) continue;
      const level = c.depth - 1;
      const kids = c.children.length > 0;
      if (!kids || !o.isExpanded(c.path)) {
        lines.push(lineFor(c, 'leaf', ancestors));
        continue;
      }
      const place = subtotalsFor(o, level);
      const form = formAt(o, level);
      const totalText = o.subtotalLabel.replace('{label}', c.label);
      if (form === 'tabular') {
        if (place === 'top')
          lines.push(lineFor(c, 'subtotal', [...ancestors], totalText));
        walk(c, [...ancestors, c]);
        if (place === 'bottom')
          lines.push(lineFor(c, 'subtotal', [...ancestors], totalText));
      } else if (place === 'top') {
        lines.push(lineFor(c, 'subtotal', ancestors));
        walk(c, [...ancestors, c]);
      } else if (place === 'none') {
        lines.push(lineFor(c, 'parent', ancestors));
        walk(c, [...ancestors, c]);
      } else {
        lines.push(lineFor(c, 'parent', ancestors));
        walk(c, [...ancestors, c]);
        lines.push(lineFor(c, 'subtotal', [...ancestors], totalText));
      }
    }
  };
  if (o.grandTotal === 'top' || !hasRows) {
    // the grand total row may lead
  }
  const grand = (): PivotRowLine => {
    const cells = fill(cols);
    cells[0] = {
      node: tree,
      text: hasRows ? o.grandLabel : 'Total',
      rowspan: 1,
      colspan: cols,
      depth: 0,
      toggle: false,
      blank: false,
    };
    return {
      node: tree,
      kind: 'grand',
      values: true,
      cells,
      trail: [],
      depth: 0,
    };
  };
  if (o.grandTotal === 'top') lines.push(grand());
  walk(tree, []);
  if (o.grandTotal === 'bottom') lines.push(grand());
  mergeCells(lines, o, cols);
  return lines;
}

/** Applies repeat / blank / rowspan rules to the tabular and outline columns. */
function mergeCells(
  lines: PivotRowLine[],
  o: PivotViewOptions,
  cols: number,
): void {
  for (let col = 0; col < cols; col += 1) {
    let start = -1;
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i] as PivotRowLine;
      const cell = line.cells[col] as PivotHeaderCell;
      const key = line.trail[col];
      const prev = i > 0 ? (lines[i - 1] as PivotRowLine) : undefined;
      const same =
        !!key &&
        !!prev &&
        prev.trail[col] === key &&
        cell.node === key &&
        line.kind !== 'grand';
      const levelForm = formAt(
        o,
        line.trail[col] ? (line.trail[col] as PivotAxisNode).depth - 1 : 0,
      );
      if (!same || levelForm === 'compact') {
        start = i;
        continue;
      }
      if (o.repeatLabels) continue;
      if (o.mergeCells && levelForm === 'tabular') {
        const head = (lines[start] as PivotRowLine).cells[
          col
        ] as PivotHeaderCell;
        head.rowspan += 1;
        cell.rowspan = 0;
      } else if (levelForm === 'tabular') {
        cell.text = '';
        cell.blank = true;
        cell.toggle = false;
      }
    }
  }
}

/** Header tree for the API. */
export interface WarPivotGridHeaderTreeNode {
  label: string;
  path: string[];
  level: string;
  expanded: boolean;
  children: WarPivotGridHeaderTreeNode[];
}

export function headerTree(
  node: PivotAxisNode,
  isExpanded: (path: readonly string[]) => boolean,
  visibleOnly: boolean,
): WarPivotGridHeaderTreeNode[] {
  return node.children.map((c) => {
    const expanded = c.children.length > 0 && isExpanded(c.path);
    return {
      label: c.label,
      path: c.path,
      level: c.level,
      expanded,
      children:
        !visibleOnly || expanded ? headerTree(c, isExpanded, visibleOnly) : [],
    };
  });
}

/** Members of a level (0-based) that have children. */
export function membersAtLevel(
  tree: PivotAxisNode,
  level: number,
): PivotAxisNode[] {
  const out: PivotAxisNode[] = [];
  const walk = (n: PivotAxisNode) => {
    for (const c of n.children) {
      if (c.depth - 1 === level && c.children.length) out.push(c);
      walk(c);
    }
  };
  walk(tree);
  return out;
}

export const pathOfKey = (key: string): string[] =>
  key ? key.split('\u0000').slice(1) : [];

export const keyOfPath = pivotPathKey;
