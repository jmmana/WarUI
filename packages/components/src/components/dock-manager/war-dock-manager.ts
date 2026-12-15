import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { repeat } from 'lit/directives/repeat.js';
import {
  bringToFront,
  dockPane,
  floatPane,
  getFloating,
} from '@warlockcode/warui-core/dock/floating';
import { closePaneGuarded, reorderPane } from '@warlockcode/warui-core/dock/tabs';
import { dockAt, type DockZone } from '@warlockcode/warui-core/dock/docking';
import {
  normalizeLayout,
  resizeDividerByKey,
  type DockLayout,
} from '@warlockcode/warui-core/dock/layout';
import { type DockNode, type DockPane } from '@warlockcode/warui-core/dock/document-area';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { dockStyles } from './dock-styles.js';
import { en as dockManagerMessages } from '@warlockcode/warui-core/i18n/messages/dock-manager';
import { registerMessages } from '../../base/messages.js';

registerMessages('dock-manager', 'en', dockManagerMessages);

export type WarDockTabPosition = 'top' | 'bottom' | 'left' | 'right';
export type WarDockTabSizing = 'auto' | 'fixed' | 'equal' | 'shrink';
export type WarDockOverflow = 'scroll' | 'menu' | 'wrap';

export interface WarDockTabContext {
  groupId: string;
  active: boolean;
  index: number;
}

interface DragState {
  paneId: string;
  groupId: string;
}

const str = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;

const ZONES: DockZone[] = ['top', 'left', 'center', 'right', 'bottom'];

/**
 * @tag war-dock-manager
 *
 * Tab groups, split areas and floating panels described by a layout object.
 * The content of a pane is the child element with `slot` equal to the pane id.
 *
 * @fires war-pane-activate - A pane became the active tab of its group.
 * @fires war-pane-close - Cancelable; a pane is about to close.
 * @fires war-pane-reorder - A tab changed place inside its group.
 * @fires war-pane-dock - A pane was docked next to or into another group.
 * @fires war-pane-float - A pane became a floating panel or was docked again.
 * @fires war-maximize - A group was maximised or restored.
 * @fires war-layout-change - The layout changed; detail has the new layout.
 * @csspart base
 * @csspart group
 * @csspart strip
 * @csspart tab
 * @csspart panel
 * @csspart divider
 * @csspart zone
 * @slot - Pane contents; each child uses the pane id as its slot name.
 */
export class WarDockManager extends WarKitElement {
  static readonly suffix = 'dock-manager';

  static override styles = [WarKitElement.styles as never, dockStyles];

  static override properties = {
    ...WarKitElement.properties,
    layout: { type: Object },
    tabPosition: { attribute: 'tab-position', reflect: true },
    tabIcons: { type: Boolean, attribute: 'tab-icons' },
    closeButtons: { type: Boolean, attribute: 'close-buttons' },
    middleClickClose: { type: Boolean, attribute: 'middle-click-close' },
    maximizable: { type: Boolean },
    tabSizing: { attribute: 'tab-sizing' },
    overflow: {},
    reorderable: { type: Boolean },
    dockable: { type: Boolean },
    verticalText: { type: Boolean, attribute: 'vertical-text', reflect: true },
    lazy: { type: Boolean },
    compactBelow: { type: Number, attribute: 'compact-below' },
    tabTemplate: { attribute: false },
    menuOpen: { state: true },
    maximizedId: { state: true },
    hotZone: { state: true },
    overflowing: { state: true },
    compact: { state: true },
  };

  declare layout: DockLayout | null;
  declare tabPosition: WarDockTabPosition;
  declare tabIcons: boolean;
  declare closeButtons: boolean;
  declare middleClickClose: boolean;
  declare maximizable: boolean;
  declare tabSizing: WarDockTabSizing;
  declare overflow: WarDockOverflow;
  declare reorderable: boolean;
  declare dockable: boolean;
  declare verticalText: boolean;
  declare lazy: boolean;
  declare compactBelow: number;
  declare tabTemplate:
    ((pane: DockPane, context: WarDockTabContext) => unknown) | null;
  declare menuOpen: string;
  declare maximizedId: string;
  declare hotZone: string;
  declare overflowing: Record<string, boolean>;
  declare compact: boolean;

  private current: DockLayout | null = null;
  private source: DockLayout | null = null;
  private visited = new Set<string>();
  private drag: DragState | null = null;
  private dropMark: { paneId: string; side: 'before' | 'after' } | null = null;
  private announcement = '';
  private observer: ResizeObserver | null = null;

  constructor() {
    super();
    this.layout = null;
    this.tabPosition = 'top';
    this.tabIcons = true;
    this.closeButtons = true;
    this.middleClickClose = true;
    this.maximizable = false;
    this.tabSizing = 'auto';
    this.overflow = 'scroll';
    this.reorderable = true;
    this.dockable = true;
    this.verticalText = false;
    this.lazy = false;
    this.compactBelow = 0;
    this.tabTemplate = null;
    this.menuOpen = '';
    this.maximizedId = '';
    this.hotZone = '';
    this.overflowing = {};
    this.compact = false;
  }

  asText(): string[] {
    const lines: string[] = [];
    for (const root of this.roots()) {
      const walk = (node: DockNode): void => {
        if (node.panes)
          lines.push(
            `${str(node.title, str(node.id))}: ${node.panes.map((p) => String(p.title ?? p.id)).join(', ')}`,
          );
        node.children?.forEach(walk);
      };
      walk(root);
    }
    return lines;
  }

  // ------------------------------------------------------------------ API

  /** A copy of the current layout. */
  getLayout(): DockLayout | null {
    return this.current
      ? (JSON.parse(JSON.stringify(this.current)) as DockLayout)
      : null;
  }

  activatePane(paneId: string): boolean {
    const group = this.groupOf(paneId);
    if (!group?.panes || !this.current) return false;
    if (group.activePaneId === paneId) return true;
    const previous = group.activePaneId ?? null;
    const next = this.edit((layout) => {
      const target = this.findGroupIn(layout, group.id ?? '');
      if (target) target.activePaneId = paneId;
      return layout;
    });
    this.fire('war-pane-activate', {
      groupId: group.id,
      paneId,
      previousPaneId: previous,
    });
    this.say(this.text('dockManagerActivated', { name: this.nameOf(paneId) }));
    return next;
  }

  closePane(paneId: string): boolean {
    const group = this.groupOf(paneId);
    if (!group?.id || !this.current) return false;
    const result = closePaneGuarded(this.current, group.id, paneId, {
      confirmDirty: () => true,
      beforeClose: (pane) =>
        this.dispatchEvent(
          new CustomEvent('war-pane-close', {
            detail: { paneId, groupId: group.id, pane },
            cancelable: true,
            bubbles: true,
            composed: true,
          }),
        ),
    });
    if (!result.closed) return false;
    const name = this.nameOf(paneId);
    this.adopt(result.layout, 'close');
    this.say(this.text('dockManagerClosed', { name }));
    return true;
  }

  movePane(paneId: string, index: number): boolean {
    const group = this.groupOf(paneId);
    if (!group?.id || !this.current) return false;
    const next = reorderPane(this.current, group.id, paneId, index);
    this.adopt(next, 'reorder');
    this.fire('war-pane-reorder', { groupId: group.id, paneId, index });
    return true;
  }

  dock(
    paneId: string,
    targetGroupId: string,
    zone: DockZone = 'center',
  ): boolean {
    if (!this.current) return false;
    try {
      const next = dockAt(this.current, paneId, targetGroupId, zone);
      if (next === this.current) return false;
      this.adopt(next, 'dock');
      this.fire('war-pane-dock', { paneId, targetGroupId, zone });
      this.say(
        this.text('dockManagerMoved', {
          name: this.nameOf(paneId),
          group: this.groupTitle(targetGroupId),
        }),
      );
      return true;
    } catch (error) {
      this.fail(error);
      return false;
    }
  }

  float(
    paneId: string,
    bounds = { x: 24, y: 24, width: 320, height: 220 },
  ): boolean {
    if (!this.current) return false;
    try {
      this.adopt(floatPane(this.current, paneId, bounds), 'float');
      this.fire('war-pane-float', { paneId, floating: true });
      return true;
    } catch (error) {
      this.fail(error);
      return false;
    }
  }

  dockFloating(paneId: string, groupId: string): boolean {
    if (!this.current) return false;
    try {
      this.adopt(dockPane(this.current, paneId, { groupId }), 'dock');
      this.fire('war-pane-float', { paneId, floating: false });
      return true;
    } catch (error) {
      this.fail(error);
      return false;
    }
  }

  private redock(pane: DockPane | undefined): void {
    if (!pane || !this.current) return;
    const target = this.firstDockedGroup();
    if (target?.id) this.dockFloating(pane.id, target.id);
  }

  private firstDockedGroup(): DockNode | undefined {
    let found: DockNode | undefined;
    const walk = (node: DockNode): void => {
      if (!found && node.panes) found = node;
      node.children?.forEach(walk);
    };
    if (this.current) walk(this.current.root);
    return found;
  }

  maximize(groupId: string | null): void {
    const next = groupId ?? '';
    if (next === this.maximizedId) return;
    this.maximizedId = next;
    this.fire('war-maximize', { groupId: groupId, maximized: next !== '' });
  }

  // ------------------------------------------------------------ internals

  private groupOf(paneId: string): DockNode | undefined {
    let found: DockNode | undefined;
    const walk = (node: DockNode): void => {
      if (node.panes?.some((p) => p.id === paneId)) found = node;
      node.children?.forEach(walk);
    };
    for (const root of this.roots()) walk(root);
    return found;
  }

  private roots(layout: DockLayout | null = this.current): DockNode[] {
    if (!layout) return [];
    return [layout.root, ...getFloating(layout).map((w) => w.root)];
  }

  private findGroupIn(layout: DockLayout, id: string): DockNode | undefined {
    let found: DockNode | undefined;
    const walk = (node: DockNode): void => {
      if (node.id === id) found = node;
      node.children?.forEach(walk);
    };
    for (const root of this.roots(layout)) walk(root);
    return found;
  }

  private groupTitle(id: string): string {
    const group = this.current ? this.findGroupIn(this.current, id) : undefined;
    return str(group?.title, id);
  }

  private nameOf(paneId: string): string {
    const pane = this.groupOf(paneId)?.panes?.find((p) => p.id === paneId);
    return String(pane?.title ?? paneId);
  }

  private edit(change: (layout: DockLayout) => DockLayout): boolean {
    if (!this.current) return false;
    const copy = JSON.parse(JSON.stringify(this.current)) as DockLayout;
    this.adopt(change(copy), 'activate');
    return true;
  }

  private adopt(next: DockLayout, reason: string): void {
    this.current = next;
    this.requestUpdate();
    this.fire('war-layout-change', { layout: this.getLayout(), reason });
  }

  private fire(type: string, detail: Record<string, unknown>): void {
    this.dispatchEvent(
      new CustomEvent(type, { detail, bubbles: true, composed: true }),
    );
  }

  private say(text: string): void {
    this.announcement = text;
    this.requestUpdate();
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('layout') && this.layout !== this.source) {
      this.source = this.layout;
      if (this.layout) {
        try {
          this.current = normalizeLayout(this.layout).layout;
        } catch (error) {
          this.current = null;
          this.fail(error);
        }
      } else this.current = null;
    }
    for (const root of this.roots()) this.markVisited(root);
  }

  private markVisited(node: DockNode): void {
    if (node.activePaneId) this.visited.add(node.activePaneId);
    node.children?.forEach((child) => this.markVisited(child));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      this.observer = new view.ResizeObserver(() => this.measure());
      this.observer.observe(this);
    }
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.measure();
    if (!this.hasUpdated) return;
    const active =
      this.renderRoot.querySelector<HTMLElement>('.tab[data-active]');
    if (
      active &&
      typeof active.scrollIntoView === 'function' &&
      changed.has('current' as never)
    ) {
      active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  private measure(): void {
    const width = this.getBoundingClientRect().width;
    const compact =
      this.compactBelow > 0 && width > 0 && width < this.compactBelow;
    if (compact !== this.compact) {
      this.compact = compact;
      this.toggleAttribute('data-compact', compact);
    }
    const next: Record<string, boolean> = {};
    for (const strip of this.renderRoot.querySelectorAll<HTMLElement>(
      '.tabs[data-group]',
    )) {
      const vertical =
        this.tabPosition === 'left' || this.tabPosition === 'right';
      const over = vertical
        ? strip.scrollHeight > strip.clientHeight + 1
        : strip.scrollWidth > strip.clientWidth + 1;
      if (over) next[strip.dataset['group'] ?? ''] = true;
    }
    const same =
      Object.keys(next).length === Object.keys(this.overflowing).length &&
      Object.keys(next).every((key) => this.overflowing[key]);
    if (!same) this.overflowing = next;
  }

  // ------------------------------------------------------------- events

  private onTabKey(
    event: KeyboardEvent,
    group: DockNode,
    pane: DockPane,
  ): void {
    const panes = group.panes ?? [];
    const index = panes.findIndex((p) => p.id === pane.id);
    const vertical =
      this.tabPosition === 'left' || this.tabPosition === 'right';
    const rtl = this.direction === 'rtl';
    const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    if (
      event.altKey &&
      this.reorderable &&
      (event.key === forward || event.key === back)
    ) {
      event.preventDefault();
      this.movePane(pane.id, index + (event.key === forward ? 1 : -1));
      void this.updateComplete.then(() => this.focusTab(pane.id));
      return;
    }
    let target = -1;
    if (event.key === forward) target = (index + 1) % panes.length;
    else if (event.key === back)
      target = (index - 1 + panes.length) % panes.length;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = panes.length - 1;
    else if (
      event.key === 'Delete' &&
      this.closeButtons &&
      pane['closable'] !== false
    ) {
      event.preventDefault();
      this.closePane(pane.id);
      return;
    }
    if (target < 0) return;
    event.preventDefault();
    const next = panes[target];
    if (!next) return;
    this.activatePane(next.id);
    void this.updateComplete.then(() => this.focusTab(next.id));
  }

  private focusTab(paneId: string): void {
    this.renderRoot
      .querySelector<HTMLElement>(`[data-tab="${CSS.escape(paneId)}"]`)
      ?.focus();
  }

  private onTabAux(event: MouseEvent, pane: DockPane): void {
    if (
      event.button !== 1 ||
      !this.middleClickClose ||
      pane['closable'] === false
    )
      return;
    event.preventDefault();
    this.closePane(pane.id);
  }

  private scrollStrip(groupId: string, direction: 1 | -1): void {
    const strip = this.renderRoot.querySelector<HTMLElement>(
      `.tabs[data-group="${CSS.escape(groupId)}"]`,
    );
    if (!strip) return;
    const vertical =
      this.tabPosition === 'left' || this.tabPosition === 'right';
    const rtl = this.direction === 'rtl' && !vertical ? -1 : 1;
    const amount =
      (vertical ? strip.clientHeight : strip.clientWidth) *
      0.6 *
      direction *
      rtl;
    if (vertical) strip.scrollBy({ top: amount });
    else strip.scrollBy({ left: amount });
  }

  private onDragStart(event: DragEvent, group: DockNode, pane: DockPane): void {
    this.drag = { paneId: pane.id, groupId: group.id ?? '' };
    event.dataTransfer?.setData('text/plain', pane.id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    this.requestUpdate();
  }

  private onDragEnd(): void {
    this.drag = null;
    this.dropMark = null;
    this.hotZone = '';
    this.requestUpdate();
  }

  private onTabDragOver(
    event: DragEvent,
    group: DockNode,
    pane: DockPane,
  ): void {
    if (!this.drag || !this.reorderable) return;
    event.preventDefault();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const vertical =
      this.tabPosition === 'left' || this.tabPosition === 'right';
    const mid = vertical
      ? rect.top + rect.height / 2
      : rect.left + rect.width / 2;
    const at = vertical ? event.clientY : event.clientX;
    const rtl = this.direction === 'rtl' && !vertical;
    const before = rtl ? at > mid : at < mid;
    this.dropMark = { paneId: pane.id, side: before ? 'before' : 'after' };
    this.requestUpdate();
    void group;
  }

  private onTabDrop(event: DragEvent, group: DockNode, pane: DockPane): void {
    if (!this.drag || !this.reorderable) return;
    event.preventDefault();
    const panes = group.panes ?? [];
    const dragged = this.drag;
    const mark = this.dropMark;
    let index = panes.findIndex((p) => p.id === pane.id);
    if (mark?.side === 'after') index += 1;
    this.onDragEnd();
    if (dragged.groupId === group.id) {
      const from = panes.findIndex((p) => p.id === dragged.paneId);
      if (from < index) index -= 1;
      this.movePane(dragged.paneId, index);
    } else if (this.current && group.id) {
      const next = dockAt(
        this.current,
        dragged.paneId,
        group.id,
        'center',
        index,
      );
      this.adopt(next, 'dock');
      this.fire('war-pane-dock', {
        paneId: dragged.paneId,
        targetGroupId: group.id,
        zone: 'center',
      });
    }
  }

  private onGroupDragOver(event: DragEvent, group: DockNode): void {
    if (!this.drag || !this.dockable) return;
    event.preventDefault();
    if (!this.hotZone.startsWith(`${group.id}:`))
      this.hotZone = `${group.id}:center`;
  }

  private onZoneDrop(event: DragEvent, group: DockNode, zone: DockZone): void {
    if (!this.drag) return;
    event.preventDefault();
    const dragged = this.drag;
    this.onDragEnd();
    if (zone === 'center' && dragged.groupId === group.id) return;
    this.dock(dragged.paneId, group.id ?? '', zone);
  }

  private onSashKey(event: KeyboardEvent, node: DockNode, index: number): void {
    const rtl =
      this.direction === 'rtl' && node['orientation'] === 'horizontal';
    let key = event.key;
    if (rtl && key === 'ArrowLeft') key = 'ArrowRight';
    else if (rtl && key === 'ArrowRight') key = 'ArrowLeft';
    const sizes = (node['sizes'] as number[] | undefined) ?? [];
    const next = resizeDividerByKey(sizes, index, key, event.shiftKey);
    if (next.every((v, i) => v === sizes[i])) return;
    event.preventDefault();
    this.resizeNode(node.id ?? '', next);
  }

  private resizeNode(nodeId: string, sizes: number[]): void {
    this.edit((layout) => {
      const node = this.findGroupIn(layout, nodeId);
      if (node) node['sizes'] = sizes;
      return layout;
    });
  }

  private onSashPointer(
    event: PointerEvent,
    node: DockNode,
    index: number,
  ): void {
    const sash = event.currentTarget as HTMLElement;
    const parent = sash.parentElement;
    if (!parent) return;
    const vertical = node['orientation'] === 'vertical';
    const rect = parent.getBoundingClientRect();
    const total = vertical ? rect.height : rect.width;
    if (total <= 0) return;
    sash.setPointerCapture?.(event.pointerId);
    const start = vertical ? event.clientY : event.clientX;
    const base = [...((node['sizes'] as number[] | undefined) ?? [])];
    const flip = this.direction === 'rtl' && !vertical ? -1 : 1;
    const move = (e: PointerEvent): void => {
      const delta =
        (((vertical ? e.clientY : e.clientX) - start) / total) * flip;
      const a = base[index] ?? 0;
      const b = base[index + 1] ?? 0;
      const min = Math.min(0.05, (a + b) / 2);
      const nextA = Math.min(Math.max(a + delta, min), a + b - min);
      const out = [...base];
      out[index] = nextA;
      out[index + 1] = a + b - nextA;
      this.resizeNode(node.id ?? '', out);
    };
    const up = (): void => {
      sash.removeEventListener('pointermove', move);
      sash.removeEventListener('pointerup', up);
      sash.removeEventListener('pointercancel', up);
    };
    sash.addEventListener('pointermove', move);
    sash.addEventListener('pointerup', up);
    sash.addEventListener('pointercancel', up);
  }

  private onFloatPointer(event: PointerEvent, windowId: string): void {
    if ((event.target as HTMLElement).closest('button')) return;
    const head = event.currentTarget as HTMLElement;
    head.setPointerCapture?.(event.pointerId);
    const start = { x: event.clientX, y: event.clientY };
    const win = getFloating(this.current as DockLayout).find(
      (w) => w.id === windowId,
    );
    if (!win || !this.current) return;
    const origin = { ...win.bounds };
    this.adopt(bringToFront(this.current, windowId), 'float');
    const move = (e: PointerEvent): void => {
      this.edit((layout) => {
        const target = getFloating(layout).find((w) => w.id === windowId);
        if (target) {
          target.bounds.x = origin.x + (e.clientX - start.x);
          target.bounds.y = origin.y + (e.clientY - start.y);
        }
        return layout;
      });
    };
    const up = (): void => {
      head.removeEventListener('pointermove', move);
      head.removeEventListener('pointerup', up);
    };
    head.addEventListener('pointermove', move);
    head.addEventListener('pointerup', up);
  }

  // ------------------------------------------------------------ rendering

  private renderIcon(pane: DockPane): unknown {
    const icon = pane['icon'];
    if (!this.tabIcons || typeof icon !== 'string' || !icon) return nothing;
    const isImage = /^(https?:|data:image\/|\/|\.\/)/.test(icon);
    return isImage
      ? html`<img
          class="icon"
          part="icon"
          src=${icon}
          alt=""
          aria-hidden="true"
        />`
      : html`<span class="icon" part="icon" aria-hidden="true">${icon}</span>`;
  }

  private renderTab(
    group: DockNode,
    pane: DockPane,
    index: number,
  ): TemplateResult {
    const active = group.activePaneId === pane.id;
    const closable = this.closeButtons && pane['closable'] !== false;
    const marked = this.dropMark?.paneId === pane.id ? this.dropMark.side : '';
    const custom = this.tabTemplate?.(pane, {
      groupId: group.id ?? '',
      active,
      index,
    });
    const badge = pane['badge'] as { value: number | string } | undefined;
    const name = String(pane.title ?? pane.id);
    return html`<div
      class="tab"
      part="tab"
      role="presentation"
      ?data-active=${active}
      ?data-dragging=${this.drag?.paneId === pane.id}
      data-drop=${marked || nothing}
      draggable=${this.reorderable ? 'true' : 'false'}
      @dragstart=${(e: DragEvent) => this.onDragStart(e, group, pane)}
      @dragend=${() => this.onDragEnd()}
      @dragover=${(e: DragEvent) => this.onTabDragOver(e, group, pane)}
      @drop=${(e: DragEvent) => this.onTabDrop(e, group, pane)}
      @auxclick=${(e: MouseEvent) => this.onTabAux(e, pane)}
      @mousedown=${(e: MouseEvent) => {
        if (e.button === 1 && this.middleClickClose) e.preventDefault();
      }}
    >
      <button
        type="button"
        class="tab-main"
        role="tab"
        data-tab=${pane.id}
        id=${`tab-${pane.id}`}
        aria-selected=${active ? 'true' : 'false'}
        aria-controls=${`panel-${pane.id}`}
        tabindex=${active ? '0' : '-1'}
        @click=${() => this.activatePane(pane.id)}
        @keydown=${(e: KeyboardEvent) => this.onTabKey(e, group, pane)}
      >
        ${
          custom !== undefined && custom !== null
            ? custom
            : html`${this.renderIcon(pane)}<span class="title" part="title"
                  >${this.isolate(name)}</span
                >${
                  badge
                    ? html`<span class="badge" part="badge"
                        >${badge.value}</span
                      >`
                    : nothing
                }${
                  pane['dirty'] === true
                    ? html`<span
                        class="dirty"
                        role="img"
                        aria-label="•"
                      ></span>`
                    : nothing
                }`
        }
      </button>
      ${
        closable
          ? html`<button
              type="button"
              class="tab-close"
              part="close"
              tabindex="-1"
              aria-label=${this.text('dockManagerClose', { name })}
              @click=${() => this.closePane(pane.id)}
            >
              ×
            </button>`
          : nothing
      }
    </div>`;
  }

  private renderMenu(group: DockNode): TemplateResult {
    const open = this.menuOpen === group.id;
    const vertical =
      this.tabPosition === 'left' || this.tabPosition === 'right';
    void vertical;
    return html`<button
        type="button"
        class="tool"
        part="overflow"
        aria-haspopup="menu"
        aria-expanded=${open ? 'true' : 'false'}
        aria-label=${this.text('dockManagerOverflow')}
        @click=${() => {
          this.menuOpen = open ? '' : (group.id ?? '');
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Escape') this.menuOpen = '';
        }}
      >
        ▾
      </button>
      ${
        open
          ? html`<ul class="menu" role="menu" part="menu">
              ${(group.panes ?? []).map(
                (pane) =>
                  html`<li role="none">
                    <button
                      type="button"
                      role="menuitem"
                      aria-current=${group.activePaneId === pane.id ? 'true' : 'false'}
                      @click=${() => {
                        this.menuOpen = '';
                        this.activatePane(pane.id);
                        void this.updateComplete.then(() =>
                          this.focusTab(pane.id),
                        );
                      }}
                    >
                      ${String(pane.title ?? pane.id)}
                    </button>
                  </li>`,
              )}
            </ul>`
          : nothing
      }`;
  }

  private renderGroup(group: DockNode, floating = false): TemplateResult {
    const panes = group.panes ?? [];
    const id = group.id ?? '';
    const position =
      (group['tabPosition'] as WarDockTabPosition | undefined) ??
      this.tabPosition;
    const vertical = position === 'left' || position === 'right';
    const over = this.overflowing[id] === true;
    const maximized = this.maximizedId === id;
    const title = str(group.title, id);
    const showZones = this.drag !== null && this.dockable && !floating;
    const active = panes.find((p) => p.id === group.activePaneId);
    const mode = this.compact ? 'menu' : this.overflow;
    return html`<section
      class="group"
      part="group"
      data-group=${id}
      data-position=${position}
      data-sizing=${this.tabSizing}
      ?data-maximized=${maximized}
      @dragover=${(e: DragEvent) => this.onGroupDragOver(e, group)}
    >
      <div class="strip" part="strip">
        ${
          over && mode === 'scroll'
            ? html`<button
                type="button"
                class="tool"
                aria-label=${this.text('dockManagerScrollBack')}
                @click=${() => this.scrollStrip(id, -1)}
              >
                ${vertical ? '▴' : this.direction === 'rtl' ? '›' : '‹'}
              </button>`
            : nothing
        }
        ${
          this.compact
            ? html`<span class="title" part="title"
                >${String(active?.title ?? '')}</span
              >`
            : nothing
        }
        <div
          class="tabs"
          role="tablist"
          data-group=${id}
          data-overflow=${mode}
          aria-orientation=${vertical ? 'vertical' : 'horizontal'}
          aria-label=${this.text('dockManagerTabs', { group: title })}
        >
          ${repeat(
            panes,
            (p) => p.id,
            (p, i) => this.renderTab(group, p, i),
          )}
        </div>
        ${
          over && mode === 'scroll'
            ? html`<button
                type="button"
                class="tool"
                aria-label=${this.text('dockManagerScrollOn')}
                @click=${() => this.scrollStrip(id, 1)}
              >
                ${vertical ? '▾' : this.direction === 'rtl' ? '‹' : '›'}
              </button>`
            : nothing
        }
        ${over || mode === 'menu' ? this.renderMenu(group) : nothing}
        <slot name="toolbar"></slot>
        ${
          this.maximizable && !floating
            ? html`<button
                type="button"
                class="tool"
                part="maximize"
                aria-pressed=${maximized ? 'true' : 'false'}
                aria-label=${this.text(maximized ? 'dockManagerRestore' : 'dockManagerMaximize', { name: title })}
                @click=${() => this.maximize(maximized ? null : id)}
              >
                ${maximized ? '❐' : '□'}
              </button>`
            : nothing
        }
      </div>
      <div class="panels" part="panels">
        ${
          panes.length === 0
            ? html`<div class="empty" part="empty">
                ${this.text('dockManagerEmpty')}
              </div>`
            : panes.map((pane) => {
                const isActive = group.activePaneId === pane.id;
                const render =
                  !this.lazy || isActive || this.visited.has(pane.id);
                return html`<div
                  class="panel"
                  part="panel"
                  role="tabpanel"
                  id=${`panel-${pane.id}`}
                  aria-labelledby=${`tab-${pane.id}`}
                  ?hidden=${!isActive}
                >
                  ${render ? html`<slot name=${pane.id}></slot>` : nothing}
                </div>`;
              })
        }
        ${
          showZones
            ? html`<div class="zones" aria-hidden="true">
                ${ZONES.map(
                  (zone) =>
                    html`<div
                      class="zone"
                      part="zone"
                      data-zone=${zone}
                      ?data-hot=${this.hotZone === `${id}:${zone}`}
                      @dragenter=${() => {
                        this.hotZone = `${id}:${zone}`;
                      }}
                      @dragover=${(e: DragEvent) => {
                        e.preventDefault();
                        if (this.hotZone !== `${id}:${zone}`)
                          this.hotZone = `${id}:${zone}`;
                      }}
                      @drop=${(e: DragEvent) => this.onZoneDrop(e, group, zone)}
                    ></div>`,
                )}
              </div>`
            : nothing
        }
      </div>
    </section>`;
  }

  private renderNode(node: DockNode): TemplateResult {
    if (node.type === 'split') {
      const kids = node.children ?? [];
      const sizes = (node['sizes'] as number[] | undefined) ?? [];
      const orientation = str(node['orientation'], 'horizontal');
      const parts: unknown[] = [];
      kids.forEach((child, i) => {
        parts.push(
          html`<div
            class="cell"
            style=${styleMap({ flex: `${sizes[i] ?? 1} 1 0%` })}
          >
            ${this.renderNode(child)}
          </div>`,
        );
        if (i < kids.length - 1)
          parts.push(
            html`<div
              class="sash"
              part="divider"
              role="separator"
              tabindex="0"
              aria-label=${this.text('dockManagerDivider')}
              aria-orientation=${orientation === 'vertical' ? 'horizontal' : 'vertical'}
              aria-valuenow=${Math.round((sizes[i] ?? 0) * 100)}
              aria-valuemin="0"
              aria-valuemax="100"
              @keydown=${(e: KeyboardEvent) => this.onSashKey(e, node, i)}
              @pointerdown=${(e: PointerEvent) => this.onSashPointer(e, node, i)}
            ></div>`,
          );
      });
      return html`<div class="split" data-orientation=${orientation}>
        ${parts}
      </div>`;
    }
    return this.renderGroup(node);
  }

  private renderFloats(): unknown {
    if (!this.current) return nothing;
    const list = getFloating(this.current);
    if (list.length === 0) return nothing;
    return html`<div class="floats">
      ${list.map((win) => {
        const pane = win.root.panes?.[0];
        const name = String(pane?.title ?? win.id);
        return html`<div
          class="float"
          part="floating"
          role="group"
          aria-label=${this.text('dockManagerFloating', { name })}
          style=${styleMap({
            insetInlineStart: `${win.bounds.x}px`,
            insetBlockStart: `${win.bounds.y}px`,
            inlineSize: `${win.bounds.width}px`,
            blockSize: `${win.bounds.height}px`,
            zIndex: String(win.zIndex),
          })}
        >
          <div
            class="float-head"
            @pointerdown=${(e: PointerEvent) => this.onFloatPointer(e, win.id)}
            @dblclick=${() => this.redock(pane)}
          >
            <span class="title">${name}</span>
            <button
              type="button"
              class="tool"
              aria-label=${this.text('dockManagerFloatClose', { name })}
              @click=${() => pane && this.closePane(pane.id)}
            >
              ×
            </button>
          </div>
          <div class="float-body">${this.renderGroup(win.root, true)}</div>
        </div>`;
      })}
    </div>`;
  }

  protected override render(): TemplateResult {
    const body = html`<div
      class="dock"
      role="group"
      aria-label=${this.label || this.text('dockManagerLabel')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.menuOpen) this.menuOpen = '';
        if (e.key === 'Escape' && this.maximizedId) this.maximize(null);
      }}
    >
      ${this.current ? this.renderNode(this.current.root) : nothing}
      ${this.renderFloats()}
      <div class="live" role="status" aria-live="polite">
        ${this.announcement}
      </div>
    </div>`;
    return this.kit(body);
  }
}

defineWarElement('dock-manager', WarDockManager);

declare global {
  interface HTMLElementTagNameMap {
    'war-dock-manager': WarDockManager;
  }
}
