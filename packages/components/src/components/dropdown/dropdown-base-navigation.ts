import { findItem } from './dropdown-model.js';
import { handleWithDropdownKeys } from './dropdown-keys-loader.js';
import type { WarDropdownItem } from './dropdown-types.js';
import { html } from 'lit';
import { getDropdownHost } from './dropdown-host.js';
import { DropdownBaseActivation } from './dropdown-base-activation.js';
import type * as Remote from './features/remote.js';
import type * as Virtual from './features/virtual.js';

/** Keyboard navigation, submenus and highlight of the dropdown. */
export abstract class DropdownBaseNavigation extends DropdownBaseActivation {
  private readonly onScroll = async (event: Event): Promise<void> => {
    const host = getDropdownHost(this);
    const box = event.target as HTMLElement;
    host.scrolled = box.scrollTop;
    await this.feature<typeof Remote>('remote')?.more(this, box);
  };


  protected openSubmenu(id: string, focusChild: boolean): void {
    const host = getDropdownHost(this);
    clearTimeout(host.subTimer);
    const parents = host.parentsOf(id);
    if (host.layout === 'tree') {
      host.path = host.path.includes(id)
        ? host.path.filter((p) => p !== id)
        : [...host.path, id];
    } else if (parents.length < host.maxDepth) host.path = [...parents, id];
    if (!focusChild) return;
    void this.updateComplete.then(() => {
      const first = findItem(host.source, id)?.children?.find(
        (c) => !c.disabled && c.type !== 'separator',
      );
      if (first) this.activate_(first.id);
    });
  }


  private elements(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[part~="item"]')];
  }


  private activate_(id: string, focus = true): void {
    const host = getDropdownHost(this);
    if (host.active !== id) {
      host.active = id;
      this.fire('highlight', { id });
    }
    if (!focus) return;
    void this.updateComplete.then(() => {
      const element = this.elements().find((e) => e.dataset.id === id);
      element?.scrollIntoView?.({ block: 'nearest' });
      if (host.focusMode === 'roving') element?.focus();
    });
  }


  override focusPanel(): void {
    handleWithDropdownKeys((keys) =>
      keys.focusDropdownPanel(getDropdownHost(this)),
    );
  }


  /** Brings a row of a virtual list into view. */
  private updateScrollToItem(id: string): void {
    this.feature<typeof Virtual>('virtual')?.scrollTo(this, id);
  }


  private reachable(item: WarDropdownItem): boolean {
    const host = getDropdownHost(this);
    return (
      item.type !== 'separator' &&
      item.type !== 'label' &&
      (!item.disabled || host.focusableDisabled)
    );
  }


  private readonly handleListKeydown = (event: KeyboardEvent): void =>
    handleWithDropdownKeys((keys) =>
      keys.handleListKey(getDropdownHost(this), event),
    );


  /** Goes up one submenu level; returns `false` when already at the top. */
  goBack(): boolean {
    const host = getDropdownHost(this);
    if (!host.path.length) return false;
    this.closeLevel();
    return true;
  }


  private closeLevel(): void {
    const host = getDropdownHost(this);
    const parent = host.path.at(-1)!;
    host.path = host.path.slice(0, -1);
    this.activate_(parent);
  }


  private highlighted(item: WarDropdownItem): unknown {
    const host = getDropdownHost(this);
    const query = host.query.trim().toLowerCase();
    const at = query ? item.label.toLowerCase().indexOf(query) : -1;
    if (at < 0) return item.label;
    const end = at + query.length;
    return html`${item.label.slice(0, at)}<mark>${item.label.slice(at, end)}</mark>${item.label.slice(end)}`;
  }
}
