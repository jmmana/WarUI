import { WarDockManagerBaseProperties } from './dock-manager-base-properties.js';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type {
  DockNode,
  DockPane,
} from '@warlockcode/warui-core/dock/document-area';
import { str } from './dock-manager-zones.js';
import {
  closePaneGuarded,
  reorderPane,
} from '@warlockcode/warui-core/dock/tabs';
import { type DockZone, dockAt } from '@warlockcode/warui-core/dock/docking';
import {
  floatPane,
  dockPane,
  getFloating,
} from '@warlockcode/warui-core/dock/floating';

/** Layout model operations of the dock manager: panes, groups, floating and docking. */
export abstract class WarDockManagerBaseModel extends WarDockManagerBaseProperties {
  private current: DockLayout | null = null;
  private source: DockLayout | null = null;
  private visited = new Set<string>();
  private announcement = '';
  private observer: ResizeObserver | null = null;
  /**
   * @exception sync-public-contract Synchronous element member; callers: war-dock-manager-interaction.test.ts.
   */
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

  /**
   * A copy of the current layout.
   * @exception sync-public-contract Synchronous element member; callers: dock-manager-base-model.ts, war-dock-manager-interaction.test.ts.
   */
  getLayout(): DockLayout | null {
    return this.current
      ? (JSON.parse(JSON.stringify(this.current)) as DockLayout)
      : null;
  }
  /**
   * @exception sync-public-contract Synchronous element member; callers: dock-manager-base-interaction.ts, dock-manager-base-tab-render.ts.
   */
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
  /**
   * @exception sync-public-contract Synchronous element member; callers: dock-manager-base-interaction.ts, dock-manager-base-tab-render.ts.
   */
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
  /**
   * @exception sync-public-contract Synchronous element member; callers: dock-manager-base-interaction.ts, war-dock-manager.test.ts.
   */
  movePane(paneId: string, index: number): boolean {
    const group = this.groupOf(paneId);
    if (!group?.id || !this.current) return false;
    const next = reorderPane(this.current, group.id, paneId, index);
    this.adopt(next, 'reorder');
    this.fire('war-pane-reorder', { groupId: group.id, paneId, index });
    return true;
  }
  /**
   * @exception sync-public-contract Synchronous element member; callers: dock-manager-base-interaction.ts, war-dock-manager-interaction.test.ts.
   */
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
  /**
   * @exception sync-public-contract Synchronous element member; callers: war-dock-manager-interaction.test.ts, war-dock-manager.test.ts.
   */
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
  /**
   * @exception sync-public-contract Synchronous element member; callers: dock-manager-base-model.ts, war-dock-manager-interaction.test.ts.
   */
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
  /**
   * @exception sync-public-contract Synchronous element member; callers: dock-manager-base-group-render.ts, war-dock-manager.ts.
   */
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
  /** Roots (document or shadow roots) visited, so callers can watch them. */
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
    this.floats = getFloating(next).length > 0;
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
  private markVisited(node: DockNode): void {
    if (node.activePaneId) this.visited.add(node.activePaneId);
    node.children?.forEach((child) => this.markVisited(child));
  }
}
