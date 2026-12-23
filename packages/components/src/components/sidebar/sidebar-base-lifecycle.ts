import { mediaBelow, onMedia, watchBreakpoint, onAuto, applyAuto, watchAutoCollapse, onResize } from './sidebar-responsive.js';
import { getSidebarHost } from './sidebar-host.js';
import { fitPanels, type WarSidebarItem, type WarSidebarState } from './sidebar-model.js';
import { onEscape, handleShortcut } from './sidebar-keyboard.js';
import { text, number, date, name, details, badge } from './sidebar-format.js';
import { slotted, source, personal, sections, isOpen, rows, isCurrent } from './sidebar-items.js';
import { type Section, type Row, type WarSidebarChangeDetail } from './sidebar-types.js';
import { activePath, close, toggle, setExpanded } from './sidebar-navigation.js';
import { getStorageKey, load, save, edit, undo, reset, change, fail, notify, say } from './sidebar-state.js';
import { SidebarStateBase } from './sidebar-base-state.js';
import { WarSidebar } from './war-sidebar.js';

/** Holds the lifecycle, breakpoint, formatting and item state members of the sidebar. */
export class SidebarLifecycleBase extends SidebarStateBase {
  override connectedCallback(): void {
    super.connectedCallback();
    getSidebarHost(this).observer?.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    this.ownerDocument.addEventListener('keydown', this.onShortcut);
    this.watchBreakpoint();
    this.watchAutoCollapse();
    const parent = this.parentElement;
    if (parent && typeof ResizeObserver !== 'undefined') {
      const resizer = new ResizeObserver(() => this.onResize());
      getSidebarHost(this).resizer = resizer;
      resizer.observe(parent);
      resizer.observe(this);
    }
  }

  override disconnectedCallback(): void {
    getSidebarHost(this).observer?.disconnect();
    getSidebarHost(this).resizer?.disconnect();
    getSidebarHost(this).resizer = undefined;
    clearTimeout(getSidebarHost(this).hoverTimer);
    getSidebarHost(this).media?.removeEventListener('change', this.onMedia);
    getSidebarHost(this).media = undefined;
    getSidebarHost(this).autoMedia?.removeEventListener('change', this.onAuto);
    getSidebarHost(this).autoMedia = undefined;
    getSidebarHost(this).modal = false;
    this.ownerDocument.removeEventListener('keydown', this.onEscape);
    this.ownerDocument.removeEventListener('keydown', this.onShortcut);
    super.disconnectedCallback();
  }

  protected mediaBelow(width: number): MediaQueryList | undefined { return mediaBelow(getSidebarHost(this), width); }

  protected readonly onMedia = (): void => onMedia(getSidebarHost(this));

  protected watchBreakpoint(): void { watchBreakpoint(getSidebarHost(this)); }

  protected readonly onAuto = (): void => onAuto(getSidebarHost(this));

  /** Collapses below the limit and restores the user's choice above it. */
  protected applyAuto(small: boolean): void { applyAuto(getSidebarHost(this), small); }

  protected watchAutoCollapse(): void { watchAutoCollapse(getSidebarHost(this)); }

  protected onResize(): void { onResize(getSidebarHost(this)); }

  protected lastWidth = -1;

  protected fit(available: number): void {
    const panels = [...(this.parentElement?.children ?? [])].filter(
      (node): node is WarSidebar => node instanceof WarSidebar,
    );
    const collapse = fitPanels(
      available - getSidebarHost(this).minContentWidth,
      panels.map((panel) => ({
        width: panel.width || 256,
        collapsed: 64,
        priority: panel.priority,
      })),
    );
    this.applyAuto(collapse[panels.indexOf(this as unknown as WarSidebar)] ?? false);
  }

  protected readonly onEscape = (event: KeyboardEvent): void => onEscape(getSidebarHost(this), event);

  protected readonly onShortcut = (event: KeyboardEvent): void => handleShortcut(getSidebarHost(this), event);

  protected text(key: string, values?: Record<string, string | number>): string { return text(getSidebarHost(this), key, values); }

  protected number(value: number, options: Intl.NumberFormatOptions = {},): string { return number(getSidebarHost(this), value, options); }

  protected date(value: string | number | Date): string { return date(getSidebarHost(this), value); }

  protected name(item: WarSidebarItem): string { return name(getSidebarHost(this), item); }

  protected details(item: WarSidebarItem): string { return details(getSidebarHost(this), item); }

  protected badge(item: WarSidebarItem): string { return badge(getSidebarHost(this), item); }

  protected slotted(): WarSidebarItem[] { return slotted(getSidebarHost(this)); }

  /** Every item after adapters, lazy children and sanitising. */
  protected source(): WarSidebarItem[] { return source(getSidebarHost(this)); }

  /** The tree as the user sees it, before search. */
  protected personal(source: WarSidebarItem[]): WarSidebarItem[] { return personal(getSidebarHost(this), source); }

  protected sections(): Section[] { return sections(getSidebarHost(this)); }

  protected isOpen(item: WarSidebarItem): boolean { return isOpen(getSidebarHost(this), item); }

  protected rows(sections: Section[]): Row[] { return rows(getSidebarHost(this), sections); }

  protected isCurrent(item: WarSidebarItem): boolean { return isCurrent(getSidebarHost(this), item); }

  /** Ancestors and the current item, for breadcrumbs. */
  get activePath(): WarSidebarItem[] { return activePath(getSidebarHost(this)); }

  protected get storageKey(): string { return getStorageKey(getSidebarHost(this)); }

  protected load(): void { load(getSidebarHost(this)); }

  protected save(patch: WarSidebarState): void { save(getSidebarHost(this), patch); }

  /** Saves a menu edit that `undo()` can step back. */
  protected edit(patch: WarSidebarState, id: string, action: string): void { edit(getSidebarHost(this), patch, id, action); }

  /** Reverts the last menu edit. */
  undo(): boolean { return undo(getSidebarHost(this)); }

  /** Forgets every saved choice. */
  reset(): void { reset(getSidebarHost(this)); }

  protected change(name: string, id: string, extra: Partial<WarSidebarChangeDetail> = {},): void { change(getSidebarHost(this), name, id, extra); }

  protected fail(action: string, error: unknown): void { fail(getSidebarHost(this), action, error); }

  protected notify(): void { notify(getSidebarHost(this)); }

  protected say(message: string): void { say(getSidebarHost(this), message); }

  protected close(): void { close(getSidebarHost(this)); }

  /** Opens or closes the overlay, or collapses or expands the panel. */
  toggle(): void { toggle(getSidebarHost(this)); }

  protected setExpanded(id: string, expanded: boolean, programmatic: boolean,): void { setExpanded(getSidebarHost(this), id, expanded, programmatic); }
}
