import type { DiagramDirection } from '@warlockcode/warui-core/diagram/a11y';
import { type DiagramConnector,type DiagramNode } from '@warlockcode/warui-core/diagram/model';
import type { DiagramSpatialIndex } from '@warlockcode/warui-core/diagram/spatial';
import { DiagramBaseFocus } from './diagram-base-focus.js';
import { closeFind,containerName,getVisibleElements,itemDescription,itemName,navigateDirection,onFrameFocusOut,onItemArrow,openFind,scheduleVisibleChange,spatialIndex } from './diagram-focus-navigation.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseFocusNavigation extends DiagramBaseFocus {
  private onFrameFocusOut = (event: FocusEvent): void => onFrameFocusOut(getDiagramHost(this), event);

  /**
   * Moves keyboard focus from `fromId` to the nearest node in `direction`.
   * Returns the id reached, or undefined when no node lies that way.
   */
  navigateDirection(fromId: string, direction: DiagramDirection): string | undefined { return navigateDirection(getDiagramHost(this), fromId, direction); }

  /** Handles the arrow keys of a focused item. Returns true when consumed. */
  private onItemArrow(id: string, event: KeyboardEvent): boolean { return onItemArrow(getDiagramHost(this), id, event); }

  private itemName(kind: 'node' | 'edge', id: string, item?: DiagramNode | DiagramConnector,): { name: string; full: string } { return itemName(getDiagramHost(this), kind, id, item); }

  private itemDescription(kind: 'node' | 'edge', id: string, full: string, name: string): string | undefined { return itemDescription(getDiagramHost(this), kind, id, full, name); }

  /** The accessible name of the container: aria-label, aria-labelledby or the label. */
  private containerName(nodeCount: number): string { return containerName(getDiagramHost(this), nodeCount); }

  /** The spatial index of the current nodes and connectors (virtualization). */
  get spatialIndex(): DiagramSpatialIndex { return spatialIndex(getDiagramHost(this)); }

  /**
   * Ids of the nodes and connectors that intersect the viewport, extended by
   * `buffer` model units on every side.
   */
  getVisibleElements(buffer = 0): { nodeIds: string[]; connectorIds: string[] } { return getVisibleElements(getDiagramHost(this), buffer); }

  /** Fires `visible-change` at most once per animation frame, when the set changed. */
  private scheduleVisibleChange(nodeIds: string[], connectorIds: string[]): void { scheduleVisibleChange(getDiagramHost(this), nodeIds, connectorIds); }

  /** Opens the find bar and remembers where focus was. */
  openFind(): void { openFind(getDiagramHost(this)); }

  /** Closes the find bar, keeps the highlights and restores focus. */
  closeFind(): void { closeFind(getDiagramHost(this)); }
}
