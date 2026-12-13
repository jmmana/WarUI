export interface GridTanStackNode {
  readonly id: string;
  readonly children?: readonly GridTanStackNode[];
}

export type GridTanStackIntent =
  | { type: 'sort'; column: string; dir: 'asc' | 'desc' }
  | { type: 'expand'; id: string };

/** Flattens the TanStack row model: exactly the descendants of expanded nodes appear. */
export function gridFlattenExpanded(
  nodes: readonly GridTanStackNode[],
  expanded: ReadonlySet<string>,
  depth = 0,
): { id: string; depth: number }[] {
  const out: { id: string; depth: number }[] = [];
  for (const n of nodes) {
    out.push({ id: n.id, depth });
    if (n.children && expanded.has(n.id))
      out.push(...gridFlattenExpanded(n.children, expanded, depth + 1));
  }
  return out;
}

/** Bridge: the grid emits intents, TanStack owns state; only viewport rows plus overscan render. */
export class GridTanStackBridge {
  expanded = new Set<string>();
  sort: { column: string; dir: 'asc' | 'desc' } | undefined;
  readonly intents: GridTanStackIntent[] = [];
  constructor(
    private readonly nodes: readonly GridTanStackNode[],
    private readonly onGridIntent: (i: GridTanStackIntent) => void = () =>
      undefined,
  ) {}
  getRowKey(row: { id: string }): string {
    return row.id;
  }
  headerClick(column: string): void {
    const dir =
      this.sort?.column === column && this.sort.dir === 'asc' ? 'desc' : 'asc';
    this.sort = { column, dir };
    const i: GridTanStackIntent = { type: 'sort', column, dir };
    this.intents.push(i);
    this.onGridIntent(i);
  }
  toggle(id: string): void {
    if (this.expanded.has(id)) this.expanded.delete(id);
    else this.expanded.add(id);
    const i: GridTanStackIntent = { type: 'expand', id };
    this.intents.push(i);
    this.onGridIntent(i);
  }
  rows(): { id: string; depth: number }[] {
    return gridFlattenExpanded(this.nodes, this.expanded);
  }
  rendered(
    scrollTop: number,
    rowHeight: number,
    viewport: number,
    overscan: number,
  ): { id: string; depth: number }[] {
    const all = this.rows();
    const first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const last = Math.min(
      all.length,
      Math.ceil((scrollTop + viewport) / rowHeight) + overscan,
    );
    return all.slice(first, last);
  }
}
