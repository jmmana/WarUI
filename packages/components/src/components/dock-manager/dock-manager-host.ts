import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type {
  DockNode,
  DockPane,
} from '@warlockcode/warui-core/dock/document-area';
import type { DragState } from './dock-manager-types.js';
import type { DockZone } from '@warlockcode/warui-core/dock/docking';
import type { TemplateResult } from 'lit';
import type { WarDockManager } from './war-dock-manager.js';

/** Private members of WarDockManager that the split behavior classes reach through the host view. */
export interface DockManagerInternals {
  current: DockLayout | null;
  adopt: (next: DockLayout, reason: string) => void;
  fire: (type: string, detail: Record<string, unknown>) => void;
  edit: (change: (layout: DockLayout) => DockLayout) => boolean;
  findGroupIn: (layout: DockLayout, id: string) => DockNode | undefined;
  dropMark: { paneId: string; side: 'before' | 'after' } | null;
  drag: DragState | null;
  onDragStart: (event: DragEvent, group: DockNode, pane: DockPane) => void;
  onDragEnd: () => void;
  onTabDragOver: (event: DragEvent, group: DockNode, pane: DockPane) => void;
  onTabDrop: (event: DragEvent, group: DockNode, pane: DockPane) => void;
  onTabAux: (event: MouseEvent, pane: DockPane) => void;
  onTabKey: (event: KeyboardEvent, group: DockNode, pane: DockPane) => void;
  onGroupDragOver: (event: DragEvent, group: DockNode) => void;
  scrollStrip: (groupId: string, direction: 1 | -1) => void;
  visited: Set<string>;
  onZoneDrop: (event: DragEvent, group: DockNode, zone: DockZone) => void;
  onSashKey: (event: KeyboardEvent, node: DockNode, index: number) => void;
  onSashPointer: (event: PointerEvent, node: DockNode, index: number) => void;
  source: DockLayout | null;
  roots: (layout?: DockLayout | null) => DockNode[];
  markVisited: (node: DockNode) => void;
  observer: ResizeObserver | null;
  measure: () => void;
  renderTab: (group: DockNode, pane: DockPane, index: number) => TemplateResult;
  renderNode: (node: DockNode) => TemplateResult;
  announcement: string;
}

/** The public surface of WarDockManager plus its private members. */
export type DockManagerHost = Pick<WarDockManager, keyof WarDockManager> &
  DockManagerInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getDockManagerHost(element: unknown): DockManagerHost {
  return element as DockManagerHost;
}
