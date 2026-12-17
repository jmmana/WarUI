import type { TreeSelectionSource } from './tree-selection-types.js';
import type { TreeNode } from './tree-model.js';
import { TreeSelectionCells } from './tree-selection-cells.js';

/** Row clicks, checkboxes and keyboard selection. */
export abstract class TreeSelectionPointer extends TreeSelectionCells {
  // ------------------------------------------------------------ input




  protected rangeIds(from: string, to: string): string[] {
    const rows = this.rowsList();
    let a = rows.findIndex((r) => r.key === from);
    let b = rows.findIndex((r) => r.key === to);
    if (a < 0 || b < 0) return [to];
    if (a > b) [a, b] = [b, a];
    const out: string[] = [];
    for (const r of rows.slice(a, b + 1)) {
      out.push(r.key);
      if (this.g.rangeIncludesCollapsed && !this.grid.model.isExpanded(r.key))
        this.grid.model.walkSubtree(r.node, (n) => {
          if (n !== r.node) out.push(n.id);
        });
    }
    return out.filter((k) => {
      const n = this.grid.model.getNode(k);
      return n && this.selectable(n);
    });
  }




  protected selectRangeTo(
    target: string,
    union: boolean,
    source: TreeSelectionSource,
  ): void {
    const from = this.anchor ?? target;
    const ids = this.rangeIds(from, target);
    this.cursor = target;
    void this.run((s) => {
      if (!union) {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
      }
      for (const id of ids)
        this.setChecked(s, this.grid.model.getNode(id)!, true, this.down);
    }, source);
  }




  /** A click on a row body. */
  onRowClick(event: MouseEvent, id: string): void {
    if (this.mode === 'none' || this.unit !== 'row') return;
    if (this.g.checkboxOnly) return;
    const node = this.grid.model.getNode(id);
    if (!node || !this.selectable(node)) return;
    if (this.mode === 'single') {
      if (this.isSelected(id)) {
        if (this.g.allowDeselectOnClick)
          void this.run((s) => this.setChecked(s, node, false, false), 'click');
      } else
        void this.run((s) => {
          s.inc.clear();
          s.exc.clear();
          s.all = false;
          s.inc.add(id);
        }, 'click');
      this.anchor = id;
      return;
    }
    if (event.shiftKey) this.selectRangeTo(id, this.modKey(event), 'click');
    else if (this.modKey(event) || this.g.clickBehavior === 'toggle') {
      void this.run(
        (s) => this.setChecked(s, node, !this.isSelected(id), this.down),
        'click',
      );
      this.anchor = id;
    } else {
      void this.run((s) => {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
        this.setChecked(s, node, true, this.down);
      }, 'click');
      this.anchor = id;
    }
    this.cursor = id;
  }




  onCheckbox(id: string): void {
    const node = this.grid.model.getNode(id);
    if (!node || !this.selectable(node)) return;
    const st = this.getCheckState(id);
    const on = st !== 'checked';
    if (this.mode === 'single') {
      void this.run((s) => {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
        if (on) s.inc.add(id);
      }, 'checkbox');
    } else
      void this.run((s) => this.setChecked(s, node, on, this.down), 'checkbox');
    this.anchor = id;
  }




  /** Called before the expansion handler moves focus. */
  onKeydown(event: KeyboardEvent): void {
    if (this.mode === 'none' || this.g.keyboardSelection === false) return;
    const target = event.target as HTMLElement;
    const row = target.closest<HTMLElement>('.row[data-key]');
    if (!row) return;
    const cell = target.closest<HTMLElement>('.cell[data-field]');
    if (target !== row && target !== cell) return;
    const id = row.dataset['key']!;
    const node = this.grid.model.getNode(id);
    if (this.unit !== 'row')
      return this.onCellKey(event, id, cell?.dataset['field']);
    if (event.key === ' ' || event.code === 'Space')
      return this.toggleByKey(event, id, node);
    if (
      (event.key === 'a' || event.key === 'A') &&
      this.modKey(event) &&
      this.mode === 'multiple'
    ) {
      event.preventDefault();
      this.selectAll({ source: 'keyboard' });
      return;
    }
    if (
      this.mode === 'multiple' &&
      event.shiftKey &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp')
    )
      return this.extendRangeByKey(event, id);
  }




  /** Toggles the focused row with the space key. */
  protected toggleByKey(
    event: KeyboardEvent,
    id: string,
    node: TreeNode | undefined,
  ): void {
    if (!node || event.shiftKey) return;
    event.preventDefault();
    if (this.mode === 'single')
      void this.run((s) => {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
        if (!this.isSelected(id)) s.inc.add(id);
      }, 'keyboard');
    else
      void this.run(
        (s) => this.setChecked(s, node, !this.isSelected(id), this.down),
        'keyboard',
      );
    this.anchor = id;
    return;
  }




  /** Extends the range selection with Shift and the arrow keys. */
  protected extendRangeByKey(event: KeyboardEvent, id: string): void {
    const rows = this.rowsList();
    const at = rows.findIndex((r) => r.key === (this.cursor ?? id));
    const next = rows[at + (event.key === 'ArrowDown' ? 1 : -1)];
    if (!next) return;
    this.anchor ??= id;
    this.selectRangeTo(next.key, false, 'keyboard');
  }




  onFocusIn(id: string): void {
    if (
      this.g.selectOnFocus &&
      this.mode === 'single' &&
      this.unit === 'row' &&
      !this.isSelected(id)
    ) {
      const node = this.grid.model.getNode(id);
      if (node && this.selectable(node))
        void this.run((s) => {
          s.inc.clear();
          s.exc.clear();
          s.all = false;
          s.inc.add(id);
        }, 'keyboard');
    }
  }
}
