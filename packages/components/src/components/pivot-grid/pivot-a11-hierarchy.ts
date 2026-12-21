/* --------------------------- F03 hierarchy -------------------------- */

export interface WarPivotGridAriaNode {
  path: readonly string[];
  children: readonly WarPivotGridAriaNode[];
}


export interface WarPivotGridAriaRowInput {
  kind: 'leaf' | 'subtotal' | 'grand';
  node: WarPivotGridAriaNode;
  expanded: boolean;
  /** The row is waiting for lazily loaded children. */
  loading?: boolean;
}


export interface WarPivotGridRowAria {
  level: number;
  setsize: number;
  posinset: number;
  expanded?: boolean;
  busy?: boolean;
}


const getPathKey = (p: readonly string[]): string => p.join('\u0001');


/**
 * Counts only sibling member rows. A subtotal row is the last sibling at the
 * child level of its group (named Total); the grand total is level 1 and is
 * counted in the top-level set. Values come from the logical tree so they stay
 * right for rows rendered after virtual scrolling.
 */
export function getHierarchyAria(
  root: WarPivotGridAriaNode,
  rows: readonly WarPivotGridAriaRowInput[],
  subtotals: boolean,
  grandTotal: boolean,
): WarPivotGridRowAria[] {
  const parents = new Map<
    string,
    { children: readonly WarPivotGridAriaNode[]; idx: number }
  >();
  const walk = (n: WarPivotGridAriaNode): void => {
    n.children.forEach((c, i) => {
      parents.set(getPathKey(c.path), { children: n.children, idx: i });
      walk(c);
    });
  };
  walk(root);
  return rows.map((r) => {
    if (r.kind === 'grand') {
      const top = root.children.length;
      return { level: 1, setsize: top + 1, posinset: top + 1 };
    }
    if (r.kind === 'subtotal') {
      const n = r.node.children.length;
      return {
        level: r.node.path.length + 1,
        setsize: n + 1,
        posinset: n + 1,
      };
    }
    const info = parents.get(getPathKey(r.node.path));
    const sibs = info?.children.length ?? 1;
    const isTop = r.node.path.length === 1;
    const extra = isTop && grandTotal ? 1 : 0;
    const parentSub = subtotals && !isTop ? 1 : 0;
    const out: WarPivotGridRowAria = {
      level: Math.max(1, r.node.path.length),
      setsize: sibs + extra + parentSub,
      posinset: (info?.idx ?? 0) + 1,
    };
    if (r.node.children.length > 0) {
      out.expanded = r.expanded && !r.loading;
    }
    if (r.loading) out.busy = true;
    return out;
  });
}


/* ------------------------ F02 header association -------------------- */

export interface WarPivotGridCellHeaders {
  rowHeaders: string[];
  columnHeaders: string[];
}


/** Builds the element id of a header from its path. */
export function getHeaderId(
  scope: string,
  axis: 'r' | 'c',
  path: readonly string[],
  level: number,
): string {
  return `${scope}-${axis}${level}-${getPathKey(path.slice(0, level + 1)).replace(/\W+/g, '_')}`;
}


/** Accessible name of a header: totals say Total; truncated text keeps full text. */
export function getHeaderAccessibleName(
  label: string,
  total: 'subtotal' | 'grand' | undefined,
  strings: (key: string, p?: Record<string, string | number>) => string,
): string {
  if (!total) return label;
  return total === 'grand'
    ? strings('grandTotal')
    : strings('subtotalOf', { name: label });
}


/** Corner cell description: the row field names. */
export function getCornerName(
  rowFields: readonly string[],
  strings: (key: string) => string,
): string {
  return rowFields.length
    ? `${strings('rows')}: ${rowFields.join(', ')}`
    : strings('rows');
}
