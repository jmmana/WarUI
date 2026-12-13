export type GridPivotRowLayout = 'compact' | 'outline' | 'tabular';

export interface GridPivotLayoutNode {
  readonly key: string;
  readonly value: number;
  readonly children?: readonly GridPivotLayoutNode[];
}

export interface GridPivotLayoutRow {
  readonly cells: readonly string[];
  readonly kind: 'group' | 'leaf' | 'subtotal';
}

/** Rows per layout: compact = one indented column, outline = one column per level with headers, tabular = repeated parent labels. Subtotals at top or bottom. */
export function gridPivotLayoutRows(
  nodes: readonly GridPivotLayoutNode[],
  levels: number,
  layout: GridPivotRowLayout,
  subtotalPosition: 'top' | 'bottom' = 'bottom',
): GridPivotLayoutRow[] {
  const out: GridPivotLayoutRow[] = [];
  const walk = (list: readonly GridPivotLayoutNode[], path: string[]): void => {
    for (const n of list) {
      const p = [...path, n.key];
      const depth = path.length;
      const kids = n.children ?? [];
      const labelCells = (): string[] => {
        if (layout === 'compact') return [`${'  '.repeat(depth)}${n.key}`];
        const cells = Array.from({ length: levels }, (_, i) =>
          layout === 'tabular' ? (p[i] ?? '') : i === depth ? n.key : '',
        );
        return cells;
      };
      if (kids.length === 0) {
        out.push({ kind: 'leaf', cells: [...labelCells(), String(n.value)] });
        continue;
      }
      const head: GridPivotLayoutRow = {
        kind: 'subtotal',
        cells: [...labelCells(), String(n.value)],
      };
      if (subtotalPosition === 'top') out.push(head);
      else if (layout !== 'tabular')
        out.push({ kind: 'group', cells: [...labelCells(), ''] });
      walk(kids, p);
      if (subtotalPosition === 'bottom')
        out.push({
          ...head,
          cells:
            layout === 'compact'
              ? [`${'  '.repeat(depth)}${n.key} Total`, String(n.value)]
              : [...head.cells.slice(0, levels), String(n.value)],
        });
    }
  };
  walk(nodes, []);
  return out;
}
