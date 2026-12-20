import type { KeyContext } from './tree-a11y-types.js';
import { nodeState, type TreeRow, treeRead } from './tree-model.js';
import { fold } from './tree-a11y-labels.js';
import { TreeA11yKeys } from './tree-a11y-keys.js';

/** Cell stepping, sibling expansion and type-ahead. */
export abstract class TreeA11yCells extends TreeA11yKeys {
  /** ArrowLeft/ArrowRight: cell stepping, expand, collapse and parent focus. */
  protected keyHorizontal(ctx: KeyContext): boolean {
    const { event, id, onCell, rows, at, done, move } = ctx;
    const mode = this.mode();
    const rtl = this.isRtl();
    const k = event.key;
    const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backKey = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (
      mode === undefined &&
      this.g.expandOnRightArrow !== false &&
      this.g.collapseOnLeftArrow !== false
    )
      return false;
    if (k !== forwardKey && k !== backKey) return false;
    const forward = k === forwardKey;
    const fields = this.fields();
    if (this.focusMode() === 'cell' && onCell)
      return this.cellStep(ctx, fields, forward);
    if (mode === 'hybrid' && onCell)
      return this.hybridStep(ctx, fields, forward);
    const node = this.grid.getNodeById(id);
    const model = this.grid.model;
    const expandable = !!node && model.isExpandable(node);
    const open = expandable && model.isExpanded(id);
    if (forward) {
      if (expandable && !open) {
        if (this.g.expandOnRightArrow === false)
          return this.intoCell(id, fields, done);
        void model.setExpanded(id, true, 'keyboard');
        return done();
      }
      if (open) {
        const child = rows[at + 1];
        if (child && nodeState(child.node).parent?.id === id)
          return move(child);
        return done();
      }
      if ((mode === 'cell' || mode === 'hybrid') && fields.length > 1)
        return this.intoCell(id, fields, done);
      return done();
    }
    if (expandable && open && this.g.collapseOnLeftArrow !== false) {
      void model.setExpanded(id, false, 'keyboard');
      return done();
    }
    const parent = node ? nodeState(node).parent : undefined;
    if (parent) return move(rows.find((r) => r.key === parent.id));
    return done();
  }

  /** Horizontal step between cells while a cell has focus. */
  protected cellStep(
    ctx: KeyContext,
    fields: string[],
    forward: boolean,
  ): boolean {
    const { id, field, rows, at, done, move } = ctx;
    const i = fields.indexOf(field!);
    if (forward) {
      const f = fields[i + 1];
      return f ? move(rows[at], f) : done();
    }
    if (i > 0) return move(rows[at], fields[i - 1]);
    // first cell: the row itself takes focus
    this.focusRowElement(id);
    return done();
  }

  /** Horizontal step between cells in hybrid mode. */
  protected hybridStep(
    ctx: KeyContext,
    fields: string[],
    forward: boolean,
  ): boolean {
    const { id, field, rows, at, done, move } = ctx;
    if (forward) {
      const f = fields[fields.indexOf(field!) + 1];
      return f ? move(rows[at], f) : done();
    }
    if (fields.indexOf(field!) <= 0) {
      this.hybridCell = false;
      this.grid.requestUpdate();
      this.grid.expansion.focusRow(id);
      return done();
    }
    return move(rows[at], fields[fields.indexOf(field!) - 1]);
  }

  protected intoCell(id: string, fields: string[], done: () => true): boolean {
    if (this.mode() === 'hybrid') {
      this.hybridCell = true;
      this.grid.requestUpdate();
    }
    this.grid.expansion.focusRow(id, fields[0]);
    return done();
  }

  protected focusRowElement(id: string): void {
    this.grid.expansion.setFocus(id);
    this.grid.requestUpdate();
    void this.grid.updateComplete.then(() => {
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>(`.row[data-key="${CSS.escape(id)}"]`)
        ?.focus();
    });
  }

  focusCell(rowId: string, colId: string): boolean {
    if (!this.grid.getNodeById(rowId)) return false;
    void this.grid.scrollToKey(rowId);
    this.grid.expansion.focusRow(rowId, colId);
    this.fire('cell-focus', { rowId, colId, source: 'api' });
    return true;
  }

  get focusedCell(): { rowId: string; colId: string } | undefined {
    const rowId = this.grid.expansion.focusedId();
    if (!rowId) return undefined;
    return {
      rowId,
      colId: this.grid.expansion.focusField ?? this.grid.treeField,
    };
  }

  expandSiblings(id: string): string[] {
    const node = this.grid.getNodeById(id);
    if (!node) return [];
    const parent = nodeState(node).parent;
    const sibs = parent ? parent.children : this.grid.getRootNodes();
    const opened: string[] = [];
    for (const s of sibs)
      if (
        this.grid.model.isExpandable(s) &&
        !this.grid.model.isExpanded(s.id)
      ) {
        void this.grid.model.setExpanded(s.id, true, 'keyboard');
        opened.push(s.id);
      }
    if (opened.length)
      this.announce(
        'expanded',
        { label: `${opened.length}`, count: opened.length },
        'siblings',
      );
    return opened;
  }

  // ----------------------------------------------------------- typeahead

  protected typeaheadOn(): boolean {
    const t = this.g.typeahead;
    return t === undefined ? !!this.grid.typeAheadSearch && false : t;
  }

  protected typeaheadKey(
    event: KeyboardEvent,
    rows: TreeRow[],
    at: number,
  ): boolean {
    if (!this.typeaheadOn() || this.composing || event.isComposing)
      return false;
    if (event.ctrlKey || event.altKey || event.metaKey) return false;
    if (event.key.length !== 1) return false;
    if (event.key === ' ' && !this.typeBuffer) return false;
    const target = event.target as HTMLElement;
    if (target.closest('input,select,textarea,[contenteditable]')) return false;
    this.typeBuffer += event.key;
    clearTimeout(this.typeTimer);
    this.typeTimer = setTimeout(
      () => (this.typeBuffer = ''),
      this.g.typeaheadTimeout ?? 500,
    );
    const query = this.typeBuffer;
    const field = this.g.typeaheadColumn ?? this.grid.treeField;
    const matcher = this.g.typeaheadMatcher ?? 'prefix';
    const test = (label: string, id: string): boolean => {
      if (typeof matcher === 'function') return matcher(query, label, id);
      if (matcher === 'accent-insensitive')
        return fold(label).startsWith(fold(query));
      return label.toLowerCase().startsWith(query.toLowerCase());
    };
    const start = query.length > 1 ? at : at + 1;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[(start + i) % rows.length]!;
      const v = treeRead(r.node.row, field);
      const label =
        typeof v === 'string' || typeof v === 'number' ? String(v) : '';
      if (label && test(label, r.key)) {
        void this.grid.scale.setFocusedNode(r.key);
        this.grid.expansion.setFocus(r.key);
        this.fire('typeahead-match', { query, rowId: r.key });
        return true;
      }
    }
    this.fire('typeahead-match', { query, rowId: null });
    return true;
  }
}
