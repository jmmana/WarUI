import type { DragState } from './dock-manager-types.js';
import type {
  DockNode,
  DockPane,
} from '@warlockcode/warui-core/dock/document-area';
import { dockAt, type DockZone } from '@warlockcode/warui-core/dock/docking';
import { resizeDividerByKey } from '@warlockcode/warui-core/dock/layout';
import { getDockManagerHost } from './dock-manager-host.js';
import { WarDockManagerBaseModel } from './dock-manager-base-model.js';

/** Keyboard, drag and drop and sash interaction of the dock manager. */
export abstract class WarDockManagerBaseInteraction extends WarDockManagerBaseModel {
  private drag: DragState | null = null;
  private dropMark: { paneId: string; side: 'before' | 'after' } | null = null;
  /** Records the real size of an item and keeps the visible items in place. */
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
    const now = this.overflowing ?? {};
    const same =
      Object.keys(next).length === Object.keys(now).length &&
      Object.keys(next).every((key) => now[key]);
    if (!same) this.overflowing = Object.keys(next).length ? next : null;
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
    const host = getDockManagerHost(this);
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
    } else if (host.current && group.id) {
      const next = dockAt(
        host.current,
        dragged.paneId,
        group.id,
        'center',
        index,
      );
      host.adopt(next, 'dock');
      host.fire('war-pane-dock', {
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
    const host = getDockManagerHost(this);
    host.edit((layout) => {
      const node = host.findGroupIn(layout, nodeId);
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
}
