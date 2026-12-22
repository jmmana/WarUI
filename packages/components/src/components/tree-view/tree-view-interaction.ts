import { getFeatureController } from '../../base/features.js';
import type { TreeViewRow } from './tree-view-data.js';
import type { ChecksFeature } from './tree-view-host.js';
import { TreeKeyboard } from './tree-view-keyboard.js';
import { TreeViewState } from './tree-view-state.js';

/** What the pointer and the keyboard do on the rows. */
export class TreeViewInteraction extends TreeViewState {
  readonly #keyboard = new TreeKeyboard({
    rows: () => this.visibleRows(),
    isRtl: () => this.direction === 'rtl',
    labelOf: (row) => this.data.label(row.node),
    pageSize: () => this.#getPageSize(),
    focusKey: (key) => this.focusKey(key),
    toggle: (row, open) => this.setOpen(row.key, open),
    retry: (row) => void this.data.model.retryNodeLoad(row.key),
    select: (key, gesture) => this.select(key, gesture),
    selectAll: () => this.selectAll(),
    press: (row) => this.#handlePress(row),
    activate: (row, event) => this.#handleActivate(row, event),
    isMultiple: () => this.selectionMode === 'multiple',
    startRange: (key) => {
      if (!this.anchorKey || !this.selection.has(this.anchorKey))
        this.anchorKey = key;
    },
  });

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

  /** Space: the check box when there is one, otherwise the selection. */
  #handlePress(row: TreeViewRow): void {
    if (this.checkboxes) void this.#toggleCheck(row.key);
    else this.select(row.key, { toggle: true });
  }

  async #toggleCheck(key: string): Promise<void> {
    const node = this.data.model.getNode(key);
    if (this.disabled || !node || this.data.isDisabled(node)) return;
    const loaded = () =>
      getFeatureController<ChecksFeature>(this, 'checkboxes');
    // Once the code is here the check changes at once; before, it waits for it.
    if (loaded() || (await this.need('checkboxes'))) loaded()!.toggle(key);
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
    else if (row.expandable) this.setOpen(row.key, !row.expanded);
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
    this.focusKey(row.key);
    if (target.closest('[part="expander"]') && row.expandable)
      return this.setOpen(row.key, !row.expanded);
    if (target.closest('[part="checkbox"]'))
      return void this.#toggleCheck(row.key);
    this.select(row.key, {
      range: event.shiftKey,
      toggle: event.ctrlKey || event.metaKey,
    });
    this.#handleActivate(row, event);
    if (this.expandOnClick && row.expandable)
      this.setOpen(row.key, !row.expanded);
  };

  protected readonly handleDoubleClick = (event: MouseEvent): void => {
    const row = this.#getRowOf(event);
    const control = (event.target as Element).closest(
      '[part="expander"], [part="checkbox"], [part="retry"], a',
    );
    if (row?.expandable && !control && !this.expandOnClick)
      this.setOpen(row.key, !row.expanded);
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
