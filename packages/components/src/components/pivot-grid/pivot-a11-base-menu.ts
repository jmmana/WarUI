import { PivotA11yAriaBase } from './pivot-a11-base-aria.js';


/** Context menu of the controller. */
export class PivotA11yMenuBase extends PivotA11yAriaBase {
  /* --------------------------- context menu --------------------------- */

  openContextMenu(
    cell: HTMLElement,
    items: { id: string; label: string; run: () => void }[] = [],
  ): HTMLElement | undefined {
    this.closeContextMenu();
    const root = this.h.shadowRoot;
    if (!root) return undefined;
    const menu = this.buildMenu(items, cell);
    menu.addEventListener('keydown', (e) => this.onMenuKey(e, menu, cell));
    root.append(menu);
    this.contextMenuEl = menu;
    menu.querySelector<HTMLButtonElement>('button')?.focus();
    return menu;
  }


  /** The menu element with one button per item. */
  protected buildMenu(
    items: { id: string; label: string; run: () => void }[],
    cell: HTMLElement,
  ): HTMLElement {
    const menu = document.createElement('ul');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', this.t('contextMenu'));
    menu.className = 'a11y-menu';
    const list = items.length
      ? items
      : [{ id: 'close', label: this.t('contextMenu'), run: () => undefined }];
    for (const it of list) {
      const li = document.createElement('li');
      li.setAttribute('role', 'none');
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.textContent = it.label;
      b.tabIndex = -1;
      b.addEventListener('click', () => {
        it.run();
        this.closeContextMenu(cell);
      });
      li.append(b);
      menu.append(li);
    }
    return menu;
  }


  /** Arrow, Home, End, Escape and type-ahead keys inside the menu. */
  protected onMenuKey(e: KeyboardEvent, menu: HTMLElement, cell: HTMLElement) {
    const btns = [...menu.querySelectorAll<HTMLButtonElement>('button')];
    const i = btns.indexOf(e.target as HTMLButtonElement);
    if (e.key === 'ArrowDown') btns[(i + 1) % btns.length]?.focus();
    else if (e.key === 'ArrowUp')
      btns[(i - 1 + btns.length) % btns.length]?.focus();
    else if (e.key === 'Home') btns[0]?.focus();
    else if (e.key === 'End') btns[btns.length - 1]?.focus();
    else if (e.key === 'Escape') this.closeContextMenu(cell);
    else if (e.key.length === 1) {
      const m = btns.find((b) =>
        (b.textContent ?? '').toLowerCase().startsWith(e.key.toLowerCase()),
      );
      m?.focus();
    } else return;
    e.preventDefault();
    e.stopPropagation();
  }


  /** Opens the built-in context menu for a logical cell; the API methods mirror every item. */
  openMenuAt(row: number, col: number): boolean {
    const cell = this.cellAt({ row, col });
    if (!cell) return false;
    const tr = cell.closest('tr');
    const li = tr?.dataset.li === undefined ? -1 : Number(tr.dataset.li);
    const node = li >= 0 ? this.h.rows()[li] : undefined;
    const items: { id: string; label: string; run: () => void }[] = [];
    if (node && node.node.children.length > 0 && node.kind === 'leaf')
      items.push({
        id: 'toggle',
        label: this.t(node.expanded ? 'collapsed' : 'expanded'),
        run: () => this.h.toggleRow(node.node.path, !node.expanded),
      });
    items.push({
      id: 'close',
      label: this.t('contextMenu'),
      run: () => undefined,
    });
    this.h.emit('shortcut-triggered', { action: 'contextMenu', row, col });
    return !!this.openContextMenu(cell, items);
  }


  closeContextMenu(returnTo?: HTMLElement): void {
    this.contextMenuEl?.remove();
    this.contextMenuEl = undefined;
    returnTo?.focus({ preventScroll: true });
  }


  dispose(): void {
    this.announcer.dispose();
    this.closeContextMenu();
  }
}
