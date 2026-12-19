import { findItem } from './dropdown-model.js';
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
    const host = getDropdownHost(this);
    void this.updateComplete.then(() => {
      const search =
        this.renderRoot.querySelector<HTMLElement>('[part="search"]');
      const list = this.visibleItems().filter((i) => this.reachable(i));
      const chosen =
        host.initialFocus === 'last'
          ? list.at(-1)
          : host.initialFocus === 'selected'
            ? (list.find((i) => host.isChecked(i)) ?? list[0])
            : list[0];
      if (host.initialFocus !== 'none' && chosen)
        this.activate_(chosen.id, !search);
      if (search) search.focus();
      else if (host.focusMode === 'activedescendant' || !chosen)
        this.renderRoot
          .querySelector<HTMLElement>('[role="menu"],[role="listbox"]')
          ?.focus();
    });
  }


  private reachable(item: WarDropdownItem): boolean {
    const host = getDropdownHost(this);
    return (
      item.type !== 'separator' &&
      item.type !== 'label' &&
      (!item.disabled || host.focusableDisabled)
    );
  }


  private move(by: number, from: string, absolute?: 'first' | 'last'): void {
    const host = getDropdownHost(this);
    const parents = host.parentsOf(from);
    const level =
      host.layout !== 'drilldown' && parents.length
        ? (findItem(host.source, parents.at(-1)!)?.children ?? [])
        : this.visibleItems();
    const list = level.filter((i) => this.reachable(i));
    if (!list.length) return;
    const index = list.findIndex((i) => i.id === from);
    let next = index + by;
    if (absolute) next = absolute === 'first' ? 0 : list.length - 1;
    else if (host.loop) next = (next + list.length) % list.length;
    else next = Math.min(list.length - 1, Math.max(0, next));
    if (host.virtual)
      this.feature<typeof Virtual>('virtual')?.scrollTo(this, list[next]!.id);
    this.activate_(list[next]!.id);
  }


  private readonly onListKey = (event: KeyboardEvent): void => {
    const host = getDropdownHost(this);
    const search = (event.composedPath()[0] as Element).matches?.(
      '[part="search"]',
    );
    const id = host.active;
    const item = findItem(host.source, id);
    const rtl = this.direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const columns = host.columns > 1 ? host.columns : 1;
    if (event.key === 'ArrowDown') this.move(columns, id);
    else if (event.key === 'ArrowUp') this.move(-columns, id);
    else if (event.key === 'Home' && !search) this.move(0, id, 'first');
    else if (event.key === 'End' && !search) this.move(0, id, 'last');
    else if (event.key === forward && item?.children)
      this.openSubmenu(id, true);
    else if (event.key === forward && columns > 1) this.move(1, id);
    else if (event.key === back && columns > 1 && !host.path.length)
      this.move(-1, id);
    else if (event.key === back && host.path.length) this.closeLevel();
    else if ((event.key === 'Enter' || (event.key === ' ' && !search)) && item)
      void this.activateItem(item);
    else if (event.key === 'Escape' && host.path.length) this.closeLevel();
    else if (event.key === 'Tab') {
      if (host.tabBehaviour === 'close') void this.hide('blur');
      else if (host.tabBehaviour === 'trap') {
        event.preventDefault();
        this.move(event.shiftKey ? -1 : 1, id);
      }
      return;
    } else if (
      !search &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      clearTimeout(host.typeTimer);
      host.typed += event.key.toLowerCase();
      host.typeTimer = setTimeout(() => (host.typed = ''), 600);
      const found = this.visibleItems().find(
        (i) =>
          this.reachable(i) && i.label.toLowerCase().startsWith(host.typed),
      );
      if (found) this.activate_(found.id);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };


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
