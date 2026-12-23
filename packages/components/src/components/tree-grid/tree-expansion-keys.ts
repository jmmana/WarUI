import { INTERACTIVE } from './tree-expansion-types.js';
import { type TreeExpandSource, type TreeRow, type TreeNode, nodeState } from './tree-model.js';
import { press } from './tree-expansion-support.js';
import { TreeExpansionBulk } from './tree-expansion-bulk.js';

/** Focus, click and keyboard handling of tree rows. */
export abstract class TreeExpansionKeys extends TreeExpansionBulk {
  setFocus(id: string | undefined, field?: string): void {
    this.focusId = id;
    this.hadFocus = true;
    if (field) this.focusField = field;
    this.focusChain = id
      ? this.grid.model
          .getAncestors(id)
          .map((n) => n.id)
          .reverse()
      : [];
  }


  onClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement;
    const row = this.rowOf(event);
    if (!row) return;
    const id = row.dataset['key']!;
    this.setFocus(id);
    if (!this.grid.model.getNode(id)) return;
    if (target.closest('[data-toggle]')) {
      this.pointerToggle(id, event);
      return;
    }
    if (target.closest(INTERACTIVE)) return;
    if (this.grid.expandTrigger === 'rowClick') this.pointerToggle(id, event);
  };


  protected pointerToggle(id: string, event: MouseEvent): void {
    const mod = this.grid.subtreeToggleModifier ?? 'alt';
    const hit = {
      alt: event.altKey,
      shift: event.shiftKey,
      ctrl: event.ctrlKey,
      meta: event.metaKey,
    }[mod];
    if (hit) {
      if (this.grid.model.isExpanded(id)) this.collapseSubtree(id);
      else this.expandSubtree(id);
    } else this.toggle(id, 'pointer');
  }


  onDblClick = (event: MouseEvent): void => {
    if (this.grid.expandTrigger !== 'rowDoubleClick') return;
    const target = event.target as HTMLElement;
    const row = this.rowOf(event);
    if (!row || target.closest(`${INTERACTIVE}, [data-editable]`)) return;
    this.toggle(row.dataset['key']!, 'pointer');
  };


  onFocusIn = (event: FocusEvent): void => {
    const row = this.rowOf(event);
    if (!row) return;
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    this.setFocus(row.dataset['key'], cell?.dataset['field']);
    if (this.grid.indentGuideHighlight) this.grid.requestUpdate();
  };


  toggle(id: string, source: TreeExpandSource): void {
    void this.grid.model.setExpanded(
      id,
      !this.grid.model.isExpanded(id),
      source,
    );
  }


  onKeydown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement;
    const row = this.rowOf(event);
    if (!row) return;
    const cell = target.closest<HTMLElement>('.cell[data-field]');
    const onRow = target === row;
    const onCell = !!cell && target === cell;
    if (!onRow && !onCell) return;
    const id = row.dataset['key']!;
    const model = this.grid.model;
    const node = model.getNode(id);
    const index = this.rows.findIndex((r) => r.key === id);
    const combo = press(event);
    if (node && this.handleSubtreeKey(event, id, combo)) return;
    const field = cell?.dataset['field'];
    const move = (to: TreeRow | undefined) => {
      if (!to) return;
      event.preventDefault();
      this.focusRow(to.key, onCell ? field : undefined);
    };
    if (this.moveByRowKey(event, index, move)) return;
    this.moveByCellKey(event, { id, node, field, onCell, index, move });
  };


  /** Expands or collapses the subtree when the key matches its shortcut. */
  protected handleSubtreeKey(
    event: KeyboardEvent,
    id: string,
    combo: string,
  ): boolean {
    if (this.bound('expandSubtree').includes(combo)) {
      event.preventDefault();
      this.expandSubtree(id);
      return true;
    }
    if (this.bound('collapseSubtree').includes(combo)) {
      event.preventDefault();
      this.collapseSubtree(id);
      return true;
    }
    return false;
  }


  /** Moves the focus to the previous, next, first or last row. */
  protected moveByRowKey(
    event: KeyboardEvent,
    index: number,
    move: (to: TreeRow | undefined) => void,
  ): boolean {
    switch (event.key) {
      case 'ArrowDown':
        move(this.rows[index + 1]);
        return true;
      case 'ArrowUp':
        move(this.rows[index - 1]);
        return true;
      case 'Home':
        move(this.rows[0]);
        return true;
      case 'End':
        move(this.rows[this.rows.length - 1]);
        return true;
      default:
        return false;
    }
  }


  /** Moves the focus across cells and expands or collapses with the arrows. */
  protected moveByCellKey(
    event: KeyboardEvent,
    at: {
      id: string;
      node: TreeNode | undefined;
      field: string | undefined;
      onCell: boolean;
      index: number;
      move: (to: TreeRow | undefined) => void;
    },
  ): void {
    const { id, node, field, onCell, index, move } = at;
    const model = this.grid.model;
    const rtl = this.grid.a11y.isRtl();
    const forward = event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const backward = event.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
    if (!forward && !backward) return;
    if (onCell && field !== this.grid.treeField) {
      const fields = this.grid.fieldsInOrder();
      const next = fields[fields.indexOf(field!) + (forward ? 1 : -1)];
      if (next !== undefined) {
        event.preventDefault();
        this.focusRow(id, next);
      }
      return;
    }
    if (!node) return;
    const expandable = model.isExpandable(node);
    if (forward && expandable) {
      event.preventDefault();
      if (!model.isExpanded(id)) void model.setExpanded(id, true, 'keyboard');
      else move(this.rows[index + 1]);
    } else if (backward) {
      if (expandable && model.isExpanded(id)) {
        event.preventDefault();
        void model.setExpanded(id, false, 'keyboard');
      } else if (nodeState(node).parent) {
        event.preventDefault();
        this.focusRow(nodeState(node).parent!.id, onCell ? field : undefined);
      }
    }
  }


  focusRow(key: string, field?: string): void {
    this.setFocus(key, field);
    this.grid.requestUpdate();
    void this.grid.updateComplete.then(() => {
      const row = this.grid.shadowRoot?.querySelector<HTMLElement>(
        `.row[data-key="${CSS.escape(key)}"]`,
      );
      const cell =
        this.grid.a11y.focusMode() === 'cell'
          ? row?.querySelector<HTMLElement>(
              `.cell[data-field="${CSS.escape(this.focusField ?? '')}"]`,
            )
          : null;
      (cell ?? row)?.focus();
    });
  }
}
