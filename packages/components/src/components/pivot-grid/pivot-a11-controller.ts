import type { WarPivotGridA11yHost } from './pivot-a11-base-state.js';
import { getKeyName, getReorderKey, getNavigationTarget, getExpandKeyAction } from './pivot-a11.js';
import { PivotA11yMenuBase } from './pivot-a11-base-menu.js';



export class WarPivotGridA11yController extends PivotA11yMenuBase {
  /* ------------------------------ keyboard ----------------------------- */

  onKey(e: KeyboardEvent): boolean {
    if (!this.enabled) return false;
    const cell = this.keyCell(e);
    if (!cell) return false;
    const pos = this.posOf(cell);
    if (!pos) return false;
    if (this.shortcutKey(e, cell)) return true;
    if (this.headerToggleKey(e, cell)) return true;
    if (this.sortKey(e, cell)) return true;
    if (this.reorderColumnKey(e, cell)) return true;
    const tr = cell.closest('tr') as HTMLElement | null;
    if (
      cell.getAttribute('role') === 'rowheader' &&
      tr?.dataset.li !== undefined &&
      this.expandKey(e, tr, cell)
    )
      return true;
    return this.navigateKey(e, pos);
  }


  /** The header or data cell a key event came from, when the grid owns it. */
  protected keyCell(e: KeyboardEvent): HTMLElement | undefined {
    const target = (e.composedPath()[0] ?? e.target) as HTMLElement | undefined;
    const cell = target?.closest?.<HTMLElement>('th, td');
    if (!cell || !this.table()?.contains(cell)) return undefined;
    if (
      (e.target as HTMLElement | null)?.closest?.(
        'button, input, select, [role="separator"]',
      ) &&
      e.key !== 'ArrowDown' &&
      e.key !== 'ArrowUp'
    )
      if (!['Home', 'End'].includes(e.key)) return undefined;
    return cell;
  }


  /** Context menu and help shortcuts. */
  protected shortcutKey(e: KeyboardEvent, cell: HTMLElement): boolean {
    const name = getKeyName(e);
    const act = this.shortcuts.actionFor(name);
    if (act === 'contextMenu' || act === 'contextMenuKey') {
      e.preventDefault();
      this.openContextMenu(cell);
      return true;
    }
    if (act === 'help') {
      e.preventDefault();
      this.h.emit('shortcut-triggered', { action: act, key: name });
      return true;
    }
    return false;
  }


  /** Expands or collapses an expandable column header. */
  protected headerToggleKey(e: KeyboardEvent, cell: HTMLElement): boolean {
    if (
      cell.getAttribute('role') !== 'columnheader' ||
      !cell.hasAttribute('aria-expanded')
    )
      return false;
    const open = cell.getAttribute('aria-expanded') === 'true';
    const fwd = this.rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = this.rtl ? 'ArrowRight' : 'ArrowLeft';
    const toggle = cell.querySelector<HTMLElement>('button.toggle');
    if (
      !toggle ||
      !(
        e.key === 'Enter' ||
        (e.key === fwd && !open) ||
        (e.key === back && open)
      )
    )
      return false;
    e.preventDefault();
    toggle.click();
    const p = this.posOf(cell);
    if (p) this.pending = p;
    this.announce(this.t(open ? 'collapsed' : 'expanded'));
    return true;
  }


  /** Sorts by a value column header with the configured key. */
  protected sortKey(e: KeyboardEvent, cell: HTMLElement): boolean {
    if (
      cell.getAttribute('role') === 'columnheader' &&
      cell.hasAttribute('data-value-id') &&
      !cell.hasAttribute('aria-expanded') &&
      ((this.opts.sortTriggerKey ?? 'Enter') === 'Enter'
        ? e.key === 'Enter' && !e.ctrlKey
        : e.key === 'Enter' && e.ctrlKey)
    ) {
      e.preventDefault();
      cell.click();
      return true;
    }
    return false;
  }


  /** Moves a column member with the reorder modifier and an arrow. */
  protected reorderColumnKey(e: KeyboardEvent, cell: HTMLElement): boolean {
    const rk = getReorderKey(
      e.key,
      this.opts.reorderModifier ?? 'Alt',
      e,
      this.rtl,
    );
    const colKey = cell.dataset.columnKey;
    if (
      !(
        rk &&
        colKey &&
        cell.getAttribute('role') === 'columnheader' &&
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      )
    )
      return false;
    e.preventDefault();
    const ok = this.h.shiftColumnMember(colKey, rk === 'left' ? -1 : 1);
    if (ok) {
      const p = this.posOf(cell);
      if (p) this.pending = p;
    }
    return true;
  }


  /** Moves the focus with arrow, page, home and end keys. */
  protected navigateKey(
    e: KeyboardEvent,
    pos: { row: number; col: number },
  ): boolean {
    const dims = { ...this.dims(), rtl: this.rtl };
    const next = getNavigationTarget(e.key, pos, dims, {
      ctrl: e.ctrlKey,
      meta: e.metaKey,
    });
    if (!next) return false;
    e.preventDefault();
    const vertical =
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'PageUp' ||
      e.key === 'PageDown';
    if (vertical) next.col = Math.max(next.col, this.memory.homeColumn);
    else this.memory.setColumn(next.col);
    this.memory.remember(next, vertical);
    this.focusNow(next);
    return true;
  }


  protected expandKey(
    e: KeyboardEvent,
    tr: HTMLElement,
    cell: HTMLElement,
  ): boolean {
    const li = Number(tr.dataset.li);
    const row = this.h.rows()[li];
    if (!row || row.kind === 'grand') return false;
    const expandable = row.node.children.length > 0 && row.kind === 'leaf';
    const parent = row.node.path.length > 1;
    const act = getExpandKeyAction(
      e.key,
      { expandable, expanded: row.expanded, hasParent: parent },
      this.opts.expandOnKeys ?? 'apg',
      this.rtl,
    );
    if (!act) return false;
    e.preventDefault();
    this.runExpandAction(act, row, cell);
    return true;
  }


  /** Runs a row expand or focus action and announces the change. */
  protected runExpandAction(
    act: NonNullable<ReturnType<typeof getExpandKeyAction>>,
    row: ReturnType<WarPivotGridA11yHost['rows']>[number],
    cell: HTMLElement,
  ) {
    const path = row.node.path;
    if (act.type === 'toggle') this.h.toggleRow(path, !row.expanded);
    else if (act.type === 'expand') this.h.toggleRow(path, true);
    else if (act.type === 'collapse') this.h.toggleRow(path, false);
    else if (act.type === 'expandSiblings') this.expandSiblings(path);
    else if (act.type === 'focusFirstChild') {
      const pos = this.posOf(cell);
      if (pos) this.focusNow({ row: pos.row + 1, col: pos.col });
    } else if (act.type === 'focusParent') this.focusParentRow(path, cell);
    if (
      act.type === 'toggle' ||
      act.type === 'expand' ||
      act.type === 'collapse' ||
      act.type === 'expandSiblings'
    ) {
      const pos = this.posOf(cell);
      if (pos) this.pending = pos;
      this.announce(
        this.t(
          act.type === 'collapse' || (act.type === 'toggle' && row.expanded)
            ? 'collapsed'
            : 'expanded',
        ),
      );
    }
  }


  /** Expands every expandable row that shares the parent of `path`. */
  protected expandSiblings(path: readonly string[]) {
    for (const r of this.h.rows())
      if (
        r.kind === 'leaf' &&
        r.node.path.length === path.length &&
        r.node.children.length &&
        r.node.path.slice(0, -1).join('/') === path.slice(0, -1).join('/')
      )
        this.h.toggleRow(r.node.path, true);
  }


  /** Moves focus to the parent row of `path`. */
  protected focusParentRow(path: readonly string[], cell: HTMLElement) {
    const parentPath = path.slice(0, -1).join('\u0001');
    const pi = this.h
      .rows()
      .findIndex(
        (r) => r.kind === 'leaf' && r.node.path.join('\u0001') === parentPath,
      );
    const pos = this.posOf(cell);
    if (pi >= 0 && pos)
      this.focusNow({
        row: pi + this.h.headerRowCount(),
        col: Math.max(0, pos.col - 0),
      });
  }
}
