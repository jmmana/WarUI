import { type TreeRow, nodeState, treeRead } from './tree-model.js';
import { TreeA11yLive } from './tree-a11y-live.js';

/** Treegrid ARIA attributes, labels and expansion announcements. */
export abstract class TreeA11yAria extends TreeA11yLive {
  // ----------------------------------------------------------- structure

  /** The label of the treegrid, with the labelledby ids resolved. */
  gridLabel(): string {
    const label = this.grid.getAttribute('aria-label') ?? this.grid.ariaLabel;
    const ids = this.g.ariaLabelledBy;
    if (ids) {
      const root = this.grid.getRootNode() as Document | ShadowRoot;
      const texts: string[] = [];
      for (const id of ids.split(/\s+/).filter(Boolean)) {
        const el = root.getElementById?.(id);
        if (el?.textContent?.trim()) texts.push(el.textContent.trim());
        else
          this.warnOnce(
            `lb:${id}`,
            `aria-labelledby points to a missing id "${id}"`,
          );
      }
      if (texts.length) return texts.join(' ');
    }
    if (label) return label;
    if (this.grid.label?.trim()) return this.grid.label;
    this.warnOnce(
      'label',
      'war-tree-grid needs aria-label or ariaLabelledBy for an accessible name',
    );
    return this.msg('gridLabel');
  }

  describedBy(): string | undefined {
    const ids = this.g.ariaDescribedBy;
    if (!ids) return undefined;
    const root = this.grid.getRootNode() as Document | ShadowRoot;
    return (
      ids
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent?.trim())
        .filter(Boolean)
        .join(' ') || undefined
    );
  }

  multiselectable(): string | undefined {
    return this.grid.selectionMode === 'multiple' ? 'true' : undefined;
  }

  levelOf(row: TreeRow): number {
    return this.g.a11yFilterMode === 'flatten' && this.filterActive()
      ? 1
      : row.level;
  }

  protected filterActive(): boolean {
    return !!this.grid.query.view()?.visible;
  }

  setsizeOf(row: TreeRow): number {
    const p = this.g.childrenCountProvider;
    if (p) {
      const parent = nodeState(row.node).parent;
      if (parent) {
        const n = p(parent.id);
        if (n === undefined) return -1;
        return n;
      }
    }
    if (this.grid.rowModel === 'server' && row.setsize <= 0) return -1;
    return row.setsize;
  }

  rowDescription(row: TreeRow): string | undefined {
    if (this.g.a11yFilterMode === 'flatten' && this.filterActive())
      return this.msg('levelDescription', { level: row.level });
    return undefined;
  }

  rowLabel(row: TreeRow): string | undefined {
    const mode = this.mode();
    if (mode === 'cell') return undefined;
    const f = this.g.rowAccessibleName;
    if (!f) return undefined;
    const name = f(row.node.row, row.node.id);
    return name ? name : undefined;
  }

  rowHeaderField(): string | undefined {
    return this.g.rowHeaderColumn;
  }

  rowCountAttr(rows: number, headerRows: number): number {
    if (this.grid.server.infinite) return -1;
    return rows + headerRows;
  }

  getRowAriaAttributes(
    id: string,
  ): Record<string, string | number> | undefined {
    const row = this.grid
      .getRows()
      .find((r) => r.key === id && r.kind === 'node');
    if (!row) return undefined;
    const out: Record<string, string | number> = {
      'aria-level': this.levelOf(row),
      'aria-setsize': this.setsizeOf(row),
      'aria-posinset': row.posinset,
    };
    const model = this.grid.model;
    if (model.isExpandable(row.node))
      out['aria-expanded'] = String(model.isExpanded(id));
    const d = this.rowDescription(row);
    if (d) out['aria-description'] = d;
    return out;
  }

  getAccessibilityTree(): {
    role: string;
    label: string;
    rowCount: number;
    colCount: number;
    rows: Record<string, string | number | undefined>[];
  } {
    const grid = this.grid.shadowRoot?.querySelector('[role=treegrid]');
    return {
      role: 'treegrid',
      label: this.gridLabel(),
      rowCount: Number(grid?.getAttribute('aria-rowcount') ?? 0),
      colCount: Number(grid?.getAttribute('aria-colcount') ?? 0),
      rows: [
        ...(grid?.querySelectorAll<HTMLElement>('.row[role=row][data-key]') ??
          []),
      ].map((r) => ({
        id: r.dataset['key'],
        level: Number(r.getAttribute('aria-level')),
        setsize: Number(r.getAttribute('aria-setsize')),
        posinset: Number(r.getAttribute('aria-posinset')),
        expanded: r.getAttribute('aria-expanded') ?? undefined,
        rowindex: Number(r.getAttribute('aria-rowindex')),
      })),
    };
  }

  // --------------------------------------------------------------- expansion

  protected onExpansion(
    e: CustomEvent<{ rowId: string; source?: string }>,
    open: boolean,
  ): void {
    const d = { id: e.detail.rowId, source: e.detail.source };
    this.fire(open ? 'row-expanded' : 'row-collapsed', {
      id: d.id,
      rowId: d.id,
      source: d.source ?? 'api',
    });
    if (d.source === 'keyboard') return;
    const node = this.grid.getNodeById(d.id);
    if (!node) return;
    const label = this.labelOf(d.id);
    if (open) {
      if (node.children.length)
        this.announceExpanded(d.id, label, node.children.length);
    } else this.announce('collapsed', { label }, 'expansion');
  }

  protected announceExpanded(id: string, label: string, count: number): void {
    const verbosity = this.g.announcementVerbosity ?? 'standard';
    if (verbosity === 'minimal')
      return this.announce('expandedMinimal', { label }, 'expansion');
    if (verbosity === 'standard')
      return this.announce('expanded', { label, count }, 'expansion');
    const a = this.getRowAriaAttributes(id) ?? {};
    this.announce(
      'expandedVerbose',
      {
        label,
        count,
        level: Number(a['aria-level'] ?? 1),
        position: Number(a['aria-posinset'] ?? 1),
        size: Number(a['aria-setsize'] ?? 1),
      },
      'expansion',
    );
  }

  labelOf(id: string): string {
    const node = this.grid.getNodeById(id);
    if (!node) return id;
    const v = treeRead(node.row, this.grid.treeField);
    const f = this.g.rowAccessibleName?.(node.row, id);
    if (f) return f;
    return typeof v === 'string' || typeof v === 'number' ? String(v) : id;
  }

  get expandedRowIds(): string[] {
    return [...this.grid.getExpansionState().expanded];
  }

  expandRowChecked(id: string): boolean {
    const node = this.grid.getNodeById(id);
    if (node && !this.grid.model.isExpandable(node)) {
      this.warnOnce(
        `leaf:${id}`,
        `expandRow("${id}") ignored: the row has no children`,
      );
      return false;
    }
    return true;
  }
}
