import { nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { formatCellText } from './pivot-aggregators.js';
import type { PivotAxisNode } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { buildRowLines, formAt } from './pivot-view.js';
import type { PivotHeaderCell, PivotRowLine } from './pivot-view.js';

/** Executes columnIndexOf for WarPivotGrid. */
export function handleColumnIndexOf(host: PivotGridHost, level: number): number {
  const o = host.viewOptions();
  let n = -1;
  for (let i = 0; i <= level; i += 1) {
    const f = formAt(o, i);
    if (i === 0 || f !== 'compact' || formAt(o, i - 1) !== 'compact') n += 1;
  }
  return Math.max(0, n);
}

/** Builds the column nodes: leaves, subtotals and the grand total. */
function createColumnNodes(host: PivotGridHost, tree: PivotAxisNode): Omit<Col, 'vi'>[] {
  const out: Omit<Col, 'vi'>[] = [];
  const fieldSub = (node: PivotAxisNode) =>
    host.fieldOptions?.[node.level]?.subtotals;
  const walk = (
    n: PivotAxisNode,
    labels: string[],
    trail: PivotAxisNode[],
  ) => {
    for (const c of n.children) {
      if (host.suppressEmptyColumns && host.emptyAt([], c.path)) continue;
      const l = [...labels, c.label];
      const t = [...trail, c];
      if (c.children.length && host.isExpanded('columns', c.path)) {
        const place = fieldSub(c) ?? host.columnSubtotals ?? 'bottom';
        const sub = {
          labels: [...l, 'Total'],
          trail: t,
          node: c,
          kind: 'subtotal' as const,
        };
        if (place === 'top') out.push(sub);
        walk(c, l, t);
        if (place === 'bottom') out.push(sub);
      } else out.push({ labels: l, trail: t, node: c, kind: 'leaf' });
    }
  };
  walk(tree, [], []);
  const grand = host.columns.length
    ? {
        labels: ['Grand Total'],
        trail: [] as PivotAxisNode[],
        node: tree,
        kind: 'grand' as const,
      }
    : {
        labels: [] as string[],
        trail: [] as PivotAxisNode[],
        node: tree,
        kind: 'grand' as const,
      };
  const gp = host.columns.length ? host.columnGrandTotal : 'bottom';
  if (gp === 'top') out.unshift(grand);
  else if (gp === 'bottom') out.push(grand);
  return out;
}

/** Groups the columns by their outer labels when the value level is inside the axis. */
function getColumnsByOuterLabels(columns: Col[], pos: number): Col[] {
  const groups = new Map<string, Col[]>();
  for (const c of columns) {
    const key = c.labels.slice(0, pos).join('\u0001');
    const list = groups.get(key) ?? [];
    list.push(c);
    groups.set(key, list);
  }
  const flat: Col[] = [];
  for (const list of groups.values()) {
    const byVi = new Map<number, Col[]>();
    for (const c of list) byVi.set(c.vi, [...(byVi.get(c.vi) ?? []), c]);
    for (const cols of byVi.values()) flat.push(...cols);
  }
  return flat;
}

/** Executes colItems for WarPivotGrid. */
export function handleColItems(host: PivotGridHost): Col[] {
  const result = host.result;
  if (!result) return [];
  const out = createColumnNodes(host, result.colTree);
  const inRows = host.valuesPlacement === 'rows';
  const defs =
    inRows || !result.values.length
      ? [{ caption: '', totalCaption: undefined as string | undefined }]
      : result.values;
  const showCaption =
    !inRows &&
    (defs.length > 1 || !host.columns.length || host.showValueHeader);
  const pos = host.clampPosition();
  const placed = out.map((c) =>
    defs.map((d, vi) => {
      let labels = c.labels;
      if (d.totalCaption && c.kind !== 'leaf')
        labels = [...labels.slice(0, -1), d.totalCaption];
      if (showCaption) {
        const at = Math.min(pos ?? labels.length, labels.length);
        labels = [...labels.slice(0, at), d.caption, ...labels.slice(at)];
      }
      return { ...c, labels, vi };
    }),
  );
  if (!showCaption || pos === undefined || pos >= host.columns.length)
    return placed.flat();
  return getColumnsByOuterLabels(placed.flat(), pos);
}

/** Executes rowItems for WarPivotGrid. */
export function handleRowItems(host: PivotGridHost): RowItem[] {
  const result = host.result;
  if (!result) return [];
  const lines = host.focusPins(
    buildRowLines(result.rowTree, host.viewOptions()),
  );
  const out: RowItem[] = lines.map((line) => ({
    node: line.node,
    kind: line.kind === 'parent' ? 'leaf' : line.kind,
    vi: 0,
    line,
  }));
  if (host.valuesPlacement !== 'rows' || !result.values.length) return out;
  return out.flatMap((r) =>
    result.values.map((_v, vi) => ({
      ...r,
      vi,
      line: {
        ...r.line,
        cells: r.line.cells.map((c) => ({ ...c, rowspan: 1 })),
      },
    })),
  );
}

/** Executes rowCells for WarPivotGrid. */
export function handleRowCells(host: PivotGridHost, r: RowItem, cell: (r: RowItem, c: PivotHeaderCell, ci: number) => TemplateResult,): (TemplateResult | typeof nothing)[] {
  const out: (TemplateResult | typeof nothing)[] = [];
  let covered = 0;
  r.line.cells.forEach((c, ci) => {
    if (covered > 0) {
      covered -= 1;
      return;
    }
    if (c.rowspan === 0) return;
    out.push(cell(r, c, ci));
    covered = c.colspan - 1;
  });
  return out;
}

export interface Col {
  labels: string[];
  trail: PivotAxisNode[];
  node: PivotAxisNode;
  vi: number;
  kind: 'leaf' | 'subtotal' | 'grand';
}

export interface RowItem {
  node: PivotAxisNode;
  kind: 'leaf' | 'subtotal' | 'grand';
  vi: number;
  line: PivotRowLine;
}

/** Executes colKey for WarPivotGrid. */
export function handleColKey(host: PivotGridHost, c: Col): string {
  const base =
    c.kind === 'grand'
      ? 'grand'
      : `${c.node.path.join('/')}${c.kind === 'subtotal' ? '#total' : ''}`;
  return `${base}@${c.vi}`;
}

/** Executes matrix for WarPivotGrid. */
export function handleMatrix(host: PivotGridHost, mode: 'formatted' | 'raw'): (string | number | null)[][] {
  const root = host.shadowRoot;
  const out: (string | number | null)[][] = [];
  if (!root) return out;
  for (const tr of root.querySelectorAll('thead tr'))
    out.push(
      [...tr.querySelectorAll('th')].map(
        (th) => th.textContent?.replace(/[+−]/g, '').trim() ?? '',
      ),
    );
  const trs = [...root.querySelectorAll('tbody tr')];
  trs.forEach((tr, _x, _y, i = host.liOf(tr)) => {
    const heads = [...tr.querySelectorAll('th')].map(
      (th) => th.textContent?.replace(/[+−]/g, '').trim() ?? '',
    );
    const line = host.drawn[i] ?? [];
    out.push([
      ...heads,
      ...line.map((c) =>
        mode === 'raw'
          ? c.raw === null || c.raw === undefined
            ? ''
            : typeof c.raw === 'number'
              ? c.raw
              : formatCellText(c.raw)
          : c.text,
      ),
    ]);
  });
  return out;
}
