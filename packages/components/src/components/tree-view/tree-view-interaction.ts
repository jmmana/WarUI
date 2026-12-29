import type { TreeViewRow } from './tree-view-data.js';
import { TreeKeyboard } from './tree-view-keyboard.js';
import { TreeViewChecking } from './tree-view-checking.js';
import type { WarTreeExpandReason } from './tree-view-expand-types.js';

/** What the pointer and the keyboard do on the rows. */
export class TreeViewInteraction extends TreeViewChecking {
  readonly #keyboard = new TreeKeyboard({
    rows: () => this.visibleRows(),
    isRtl: () => this.direction === 'rtl',
    labelOf: (row) => this.data.label(row.node),
    pageSize: () => this.#getPageSize(),
    focusKey: (key) => this.focusKey(key),
    toggle: (row, open) => this.#toggleOpen(row, open, 'keyboard'),
    canExpandSiblings: () => this.expandSiblingsOnAsterisk !== false,
    canFocus: (row) => this.canFocus(row),
    checkKey: (row) => this.#getCheckKey(row),
    retry: (row) => void this.data.model.retryNodeLoad(row.key),
    select: (key, gesture) => this.select(key, gesture),
    selectAll: () => this.selectAll(),
    press: (row, isAlone) => void this.#toggleCheck(row.key, isAlone),
    activate: (row, event) => this.#handleActivate(row, event),
    isMultiple: () => this.selectionMode === 'multiple',
    startRange: (key) => {
      if (!this.anchorKey || !this.selection.has(this.anchorKey))
        this.anchorKey = key;
    },
  });

  /** @internal Whether the keys and the pointer can land on a row. */
  canFocus(row: TreeViewRow): boolean {
    if (this.getExpansion()?.isClosing(row.key)) return false;
    return this.focusableWhenDisabled || !this.data.isDisabled(row.node);
  }

  /** A disabled node is not opened or closed by the user. */
  #toggleOpen(
    row: TreeViewRow,
    open: boolean,
    reason: WarTreeExpandReason,
  ): void {
    if (!this.data.isDisabled(row.node)) this.setOpen(row.key, open, reason);
  }

  #getPageSize(): number {
    const tree = this.renderRoot.querySelector<HTMLElement>('[part="tree"]');
    const row = tree?.querySelector<HTMLElement>('.row');
    const view = Math.min(
      tree?.clientHeight || Infinity,
      this.ownerDocument.defaultView?.innerHeight ?? 400,
    );
    return Math.max(1, Math.floor(view / (row?.offsetHeight || 32)) - 1);
  }

  protected getRowElement(key: string | undefined): HTMLElement | undefined {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('.row')].find(
      (row) => row.dataset.key === key,
    );
  }

  #getCheckKey(row: TreeViewRow) {
    const item = this.data.item(row.node);
    const hasBox =
      this.checkboxes &&
      item.checkable !== false &&
      this.isNodeCheckable?.(item) !== false;
    return hasBox ? this.keyboardCheckKey : undefined;
  }

  async #toggleCheck(key: string, isAlone?: boolean): Promise<void> {
    if (this.getChecks() || (await this.need('checkboxes')))
      this.getChecks()!.toggle(key, isAlone);
  }

  /** Enter on a node: says so, then follows its link or opens and selects it. */
  #handleActivate(row: TreeViewRow, event: Event): void {
    if (this.disabled || this.data.isDisabled(row.node)) return;
    const item = this.data.item(row.node);
    const detail = { key: row.key, item };
    if (!this.emit('activate', detail, { cancelable: true })) {
      event.preventDefault();
      return;
    }
    if (event.type !== 'keydown') return;
    this.select(row.key, {});
    const link = this.getRowElement(row.key)?.querySelector('a');
    if (link) link.click();
    else if (row.expandable) {
      const expansion = this.getExpansion();
      if (expansion) expansion.handleTrigger(row, 'keyboard');
      else this.#toggleOpen(row, !row.expanded, 'keyboard');
    }
  }

  #getRowOf(event: Event): TreeViewRow | undefined {
    const element = (event.target as Element).closest<HTMLElement>('.row');
    return this.visibleRows().find((row) => row.key === element?.dataset.key);
  }

  protected readonly handleClick = (event: MouseEvent): void => {
    const row = this.#getRowOf(event);
    // A link clicked from Enter has already been reported.
    if (!row || (event.detail === 0 && (event.target as Element).closest('a')))
      return;
    const target = event.target as Element;
    if (target.closest('[part="retry"]')) {
      void this.data.model.retryNodeLoad(row.key);
      return this.focusKey(row.key);
    }
    if (!this.canFocus(row)) return;
    this.focusKey(row.key);
    if (target.closest('[part="expander"]') && row.expandable) {
      this.onToggleClick?.(row.key, event);
      return this.#toggleOpen(row, !row.expanded, 'toggle');
    }
    if (target.closest('[part="checkbox"]'))
      return void this.#toggleCheck(row.key);
    this.#handleRowClick(row, event);
  };

  /** A click on the row itself: selects, activates and may open. */
  #handleRowClick(row: TreeViewRow, event: MouseEvent): void {
    const expansion = this.getExpansion();
    if (expansion?.keepsSelection(row, event) !== true)
      this.select(row.key, {
        range: event.shiftKey,
        toggle: event.ctrlKey || event.metaKey,
      });
    this.#handleActivate(row, event);
    if (expansion?.handleRowClick(row, event)) return;
    if (this.expandOnClick && row.expandable)
      this.#toggleOpen(row, !row.expanded, 'click');
  }

  protected readonly handleDoubleClick = (event: MouseEvent): void => {
    const row = this.#getRowOf(event);
    const control = (event.target as Element).closest(
      '[part="expander"],[part="checkbox"],[part="retry"],a',
    );
    if (!row?.expandable || control) return;
    if (this.getExpansion()?.handleDoubleClick(row, event)) return;
    if (!this.expandOnClick)
      this.#toggleOpen(row, !row.expanded, 'doubleClick');
  };

  protected readonly handleKeydown = (event: KeyboardEvent): void => {
    // Keys on controls of a custom template stay with those controls.
    const target = event.target as HTMLElement;
    if (!target.classList.contains('row')) return;
    this.#keyboard.handle(event, target.dataset.key!);
  };

  protected readonly handleFocus = (event: FocusEvent): void => {
    const row = (event.target as Element).closest<HTMLElement>('.row');
    const key = row?.dataset.key;
    if (key === undefined || key === this.focusedKey) return;
    this.focusedKey = key;
    this.requestUpdate();
  };
}
