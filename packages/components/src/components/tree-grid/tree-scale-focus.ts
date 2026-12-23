import { type TreeNode, type TreeRow, treeRead, nodeState } from './tree-model.js';
import { TreeScaleReveal } from './tree-scale-reveal.js';

/** Focused node, page and type-ahead keyboard navigation. */
export abstract class TreeScaleFocus extends TreeScaleReveal {
  // --------------------------------------------------------------- keyboard

  get focusedNode(): TreeNode | undefined {
    return this.focusKey ? this.grid.model.getNode(this.focusKey) : undefined;
  }

  async setFocusedNode(id: string): Promise<boolean> {
    const ok = await this.scrollToNode(id, { align: 'nearest', focus: true });
    if (ok) this.noteFocus(id);
    return ok;
  }

  navigateToNextVisible(direction: 1 | -1 = 1): string | undefined {
    const rows = this.grid.getRows();
    const i = rows.findIndex((r) => r.key === this.focusKey);
    const next = rows[Math.max(0, Math.min(rows.length - 1, i + direction))];
    if (next) void this.setFocusedNode(next.key);
    return next?.key;
  }

  noteFocus(id: string): void {
    this.focusInside = true;
    if (this.focusKey === id) return;
    this.focusKey = id;
    this.fire('focus-changed', { id });
  }

  onFocusOut(event: FocusEvent): void {
    const key = this.focusKey;
    const row = (event.target as HTMLElement).closest?.<HTMLElement>(
      '.row[data-key]',
    );
    if (!key || row?.dataset['key'] !== key) return;
    const to = event.relatedTarget as Node | null;
    // Focus lost because the row left the DOM, not because the user moved on.
    this.focusInside = !to && !row.isConnected;
  }

  onKeydown(event: KeyboardEvent): boolean {
    const g = this.g;
    const row = (event.target as HTMLElement).closest?.<HTMLElement>(
      '.row[data-key]',
    );
    if (!row || (event.target as HTMLElement).closest('input,select,textarea'))
      return false;
    const rows = this.grid.getRows();
    const at = rows.findIndex((r) => r.key === row.dataset['key']);
    if (at < 0) return false;
    if (event.key === 'PageDown' || event.key === 'PageUp')
      return this.movePageFocus(event, rows, at);
    if (event.key === 'End' || event.key === 'Home')
      return this.moveEdgeFocus(event, rows, row);
    if (
      g.typeAheadSearch &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      event.key !== ' '
    )
      return this.focusTypedMatch(event, rows, at);
    return false;
  }


  /** Moves the focus a page up or down for PageUp and PageDown. */
  protected movePageFocus(
    event: KeyboardEvent,
    rows: TreeRow[],
    at: number,
  ): boolean {
    const g = this.g;
    const size = Math.max(
      1,
      g.pageKeyRows ??
        Math.floor(
          (this.viewportHeight() || this.grid.viewportRows * 32) /
            this.grid.colsUi.baseRowHeight,
        ) - 1,
    );
    const to =
      rows[
        Math.max(
          0,
          Math.min(
            rows.length - 1,
            at + (event.key === 'PageDown' ? size : -size),
          ),
        )
      ];
    if (to) {
      event.preventDefault();
      void this.setFocusedNode(to.key);
    }
    return true;
  }


  /** Moves the focus to the first or last row for Home and End. */
  protected moveEdgeFocus(
    event: KeyboardEvent,
    rows: TreeRow[],
    row: HTMLElement,
  ): boolean {
    const to = rows[event.key === 'End' ? rows.length - 1 : 0];
    if (to && to.key !== row.dataset['key']) {
      event.preventDefault();
      event.stopPropagation();
      void this.setFocusedNode(to.key);
      return true;
    }
    return false;
  }


  /** Focuses the next row whose label starts with the typed text. */
  protected focusTypedMatch(
    event: KeyboardEvent,
    rows: TreeRow[],
    at: number,
  ): boolean {
    this.typeBuffer += event.key.toLowerCase();
    clearTimeout(this.typeTimer);
    this.typeTimer = setTimeout(() => (this.typeBuffer = ''), 600);
    const field = this.grid.treeField;
    const label = (r: TreeRow): string => {
      const v = treeRead(nodeState(r.node).row, field);
      return (
        typeof v === 'string' || typeof v === 'number' ? String(v) : r.key
      ).toLowerCase();
    };
    const start = this.typeBuffer.length > 1 ? at : at + 1;
    for (let k = 0; k < rows.length; k++) {
      const r = rows[(start + k) % rows.length]!;
      if (r.kind === 'node' && label(r).startsWith(this.typeBuffer)) {
        event.preventDefault();
        void this.setFocusedNode(r.key);
        return true;
      }
    }
    return true;
  }


  /** Gives the focus back to the focused row after an update. */
  protected restoreRowFocus() {
    if (this.focusInside && this.focusKey) {
      const el = this.grid.shadowRoot?.querySelector<HTMLElement>(
        `.row[data-key="${CSS.escape(this.focusKey)}"]`,
      );
      try {
        if (el && !this.grid.shadowRoot?.activeElement)
          el.focus({ preventScroll: true });
      } catch {
        /* the element was detached while the update finished */
      }
    }
  }
}
