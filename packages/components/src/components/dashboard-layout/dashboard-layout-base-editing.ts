import type { LayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import type { ChangeReason, DashboardItem } from './dashboard-layout-types.js';
import { WarDashboardWidget } from './war-dashboard-widget.js';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { DashboardLayoutBaseQueries } from './dashboard-layout-base-queries.js';

import { dashboardStyles } from './dashboard-styles.js';

/** The tokens only the stylesheets of features read. */
const LATER_TOKEN_NAMES =
  '--war-dash-drag-opacity --war-dash-radius-placeholder --war-dash-placeholder-opacity --war-dash-placeholder-animation --war-dash-guide-bg';

const FLAGS = ['locked', 'static', 'draggable', 'resizable'] as const;

/** Layout changes, edit mode, theme and hidden panel actions of the dashboard layout. */
export abstract class DashboardLayoutBaseEditing extends DashboardLayoutBaseQueries {
  /** Replaces the stored layout of the active breakpoint. */
  setLayout(layout: readonly LayoutItem[], reason: ChangeReason = 'api'): void {
    const host = getDashboardLayoutHost(this);
    this.applyFlags(layout);
    host.commit(layout, reason);
  }

  /** Takes the lock flags of a layout; unless `isExact`, one it leaves out stays as it is. */
  private applyFlags(from: readonly LayoutItem[], isExact?: boolean): void {
    for (const now of getDashboardLayoutHost(this).declared()) {
      const to = (from as DashboardItem[]).find((p) => p.id === now.id);
      const changes = FLAGS.filter(
        (f) => to && (isExact || f in to) && to[f] !== now[f],
      ).map((f) => [f, to![f]] as const);
      if (changes[0]) this.updateItem(now.id, Object.fromEntries(changes));
    }
  }

  /** Where every breakpoint puts each panel, and whether it is locked. */
  private getKey(): string {
    const layouts = getDashboardLayoutHost(this).bps.map((bp) => this.layoutFor(bp));
    // Unlocked and never locked are the same layout.
    return JSON.stringify(layouts, ['id', 'x', 'y', 'w', 'h', 'locked']).replace(
      /,"\w+":false/g,
      '',
    );
  }

  moveItem(id: string, x: number, y: number): boolean {
    const host = getDashboardLayoutHost(this);
    return host.apply(id, 'move', x, y, 'api');
  }

  resizeItem(id: string, w: number, h: number): boolean {
    const host = getDashboardLayoutHost(this);
    return host.apply(id, 'resize', w, h, 'api');
  }

  addItem(item: DashboardItem): void {
    const host = getDashboardLayoutHost(this);
    host.items = [...host.items, item];
    this.updateComplete.then(
      () => {
        if (host.focusOnAdd) host.focusTile(item.id);
        this.speak(this.text('dashAdded', { title: item.title ?? item.id }));
        this.send('layout-change', host.change('add', 'commit', item.id));
      },
      () => {},
    );
  }

  /** Changes the fields of one panel, for example its `tokens`; false when there is no such panel. */
  updateItem(id: string, changes: Partial<DashboardItem>): boolean {
    const host = getDashboardLayoutHost(this);
    const base = host.declared().find((p) => p.id === id);
    if (!base) return false;
    host.items = host
      .declared()
      .map((p) => (p === base ? { ...base, ...changes, id } : p));
    return true;
  }

  removeItem(id: string): void {
    const host = getDashboardLayoutHost(this);
    const item = host.declared().find((p) => p.id === id);
    if (!item) return;
    host.items = host.items.filter((p) => p.id !== id);
    for (const child of Array.from(this.children))
      if (child instanceof WarDashboardWidget && child.item.id === id)
        child.remove();
    const sibling = host.order().find((p) => p.id !== id)?.id;
    this.updateComplete.then(
      () => {
        if (sibling && host.focusOnAdd) host.focusTile(sibling);
        this.speak(this.text('dashRemoved', { title: item.title ?? id }));
        this.send('layout-change', host.change('remove', 'commit', id));
      },
      () => {},
    );
  }

  setEditable(value: boolean): void {
    const host = getDashboardLayoutHost(this);
    host.editable = value;
  }

  get lastInputModality(): 'keyboard' | 'pointer' | 'none' {
    const host = getDashboardLayoutHost(this);
    return host.modality;
  }

  get mode(): 'edit' | 'view' {
    const host = getDashboardLayoutHost(this);
    return host.editable ? 'edit' : 'view';
  }

  /** Switches mode; a listener can cancel through `war-before-mode-change`. */
  setMode(mode: 'edit' | 'view'): boolean {
    const host = getDashboardLayoutHost(this);
    if (mode === this.mode) return true;
    if (!this.send('before-mode-change', { from: this.mode, to: mode }, true))
      return false;
    host.editable = mode === 'edit';
    return true;
  }

  private snapshot: {
    edits: Record<string, DashboardItem[]>;
    panels: DashboardItem[];
    key: string;
  } | null = null;

  get isDirty(): boolean {
    return this.snapshot !== null && this.getKey() !== this.snapshot.key;
  }

  beginEdit(): void {
    const host = getDashboardLayoutHost(this);
    this.snapshot = {
      edits: host.edits,
      panels: host.declared(),
      key: this.getKey(),
    };
    host.editable = true;
  }

  commitEdit(): void {
    const host = getDashboardLayoutHost(this);
    this.send('edit-commit', { layout: this.getLayout() });
    this.snapshot = null;
    host.editable = false;
  }

  revertEdit(): void {
    const host = getDashboardLayoutHost(this);
    if (this.snapshot) {
      host.edits = this.snapshot.edits;
      this.applyFlags(this.snapshot.panels, true);
    }
    this.snapshot = null;
    host.view = host.buildView();
    host.editable = false;
    this.requestUpdate();
    this.send('edit-revert', { layout: this.getLayout() });
  }

  /** Speaks a message to assistive technology. */
  announceMessage(message: string): void {
    this.speak(message, 'minimal');
  }

  getPanelPositionText(id: string): string {
    const host = getDashboardLayoutHost(this);
    const item = host.view?.items.find((p) => p.id === id);
    return item
      ? this.text('dashPosition', {
          x: item.x + 1,
          y: item.y + 1,
          w: item.w,
          h: item.h,
        })
      : '';
  }

  focusPanel(id: string, options: { announce?: boolean } = {}): boolean {
    const host = getDashboardLayoutHost(this);
    if (!host.view?.items.some((p) => p.id === id)) return false;
    host.focusTile(id);
    if (options.announce) this.speak(this.getPanelPositionText(id));
    return true;
  }

  getFocusedPanelId(): string {
    return (
      this.renderRoot?.querySelector<HTMLElement>('.tile:focus-within')
        ?.dataset['id'] ?? ''
    );
  }

  toggleLock(id: string): void {
    const host = getDashboardLayoutHost(this);
    const base = host.declared().find((p) => p.id === id);
    if (!base) return;
    this.send('panel-lock-change', { id, locked: !base.locked });
    this.speak(
      this.text(base.locked ? 'dashUnlockedMsg' : 'dashLocked', {
        title: base.title ?? id,
      }),
    );
    this.updateItem(id, { locked: !base.locked });
  }

  /** Switches theme and tells listeners. */
  setTheme(name: 'auto' | 'light' | 'dark' | 'high-contrast'): void {
    const previous = this.theme;
    if (name === previous) return;
    this.theme = name;
    this.send('theme-change', { theme: name, previous, source: 'api' });
  }


  /**
   * Every `--war-dash-*` token with its value on the element. An empty one is
   * not set and the stylesheet uses its fallback: padding-outer 0,
   * tile-border-hover, divider and locked-border the panel border,
   * title-font the page font, title-weight 600, radius-header the panel radius
   * less 1px, radius-handle 0, radius-placeholder the panel radius, header
   * padding 0.5rem and 0.25rem, handle-visibility visible, guide-bg the accent
   * at 8%, placeholder-opacity 1, placeholder-animation none.
   */
  getTokens(): Record<string, string> {
    const style = this.ownerDocument.defaultView?.getComputedStyle(this);
    // The names come from the stylesheet itself, so the list cannot drift.
    const names = `${dashboardStyles.cssText} ${LATER_TOKEN_NAMES}`.match(
      /--war-dash-[a-z-]*[a-z]/g,
    );
    return Object.fromEntries(
      [...new Set(names)].map((name) => [
        name,
        style?.getPropertyValue(name).trim() ?? '',
      ]),
    );
  }

  openHiddenPanel(id: string): void {
    const host = getDashboardLayoutHost(this);
    if (!host.view?.hidden.some((item) => item.id === id)) return;
    host.opened = id;
    this.send('hidden-panel-open', { id });
  }

  closeHiddenPanel(): void {
    const host = getDashboardLayoutHost(this);
    const id = host.opened;
    if (!id) return;
    host.opened = '';
    this.send('hidden-panel-close', { id });
  }

  get reducedMotionActive(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return Boolean(
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches,
    );
  }

  override asText(): string[] {
    const host = getDashboardLayoutHost(this);
    return (host.view?.items ?? []).map(
      (item) =>
        `${item.title ?? item.id}: column ${item.x + 1}, row ${item.y + 1}, ${item.w} by ${item.h}`,
    );
  }
}
