import type { DiagramDirection } from '@warlockcode/warui-core/diagram/a11y';
import type { DiagramSpatialIndex } from '@warlockcode/warui-core/diagram/spatial';
import { DiagramBaseFocus } from './diagram-base-focus.js';
import { closeFind, getVisibleElements, getNavigateDirection, onFrameFocusOut, openFind, spatialIndex } from './diagram-focus-navigation.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseFocusNavigation extends DiagramBaseFocus {
  private onFrameFocusOut = (event: FocusEvent): void => onFrameFocusOut(getDiagramHost(this), event);

  /**
   * Moves keyboard focus from `fromId` to the nearest node in `direction`.
   * Returns the id reached, or undefined when no node lies that way.
   */
  navigateDirection(fromId: string, direction: DiagramDirection): string | undefined { return getNavigateDirection(getDiagramHost(this), fromId, direction); }

  /** The spatial index of the current nodes and connectors (virtualization). */
  get spatialIndex(): DiagramSpatialIndex { return spatialIndex(getDiagramHost(this)); }

  /**
   * Ids of the nodes and connectors that intersect the viewport, extended by
   * `buffer` model units on every side.
   */
  getVisibleElements(buffer = 0): { nodeIds: string[]; connectorIds: string[] } { return getVisibleElements(getDiagramHost(this), buffer); }

  /** Opens the find bar and remembers where focus was. */
  openFind(): void { openFind(getDiagramHost(this)); }

  /** Closes the find bar, keeps the highlights and restores focus. */
  closeFind(): void { closeFind(getDiagramHost(this)); }
}
