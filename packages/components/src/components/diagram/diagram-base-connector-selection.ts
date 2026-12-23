import type { DiagramRoute } from '@warlockcode/warui-core/diagram/edges';
import { DiagramBaseConnectorInteraction } from './diagram-base-connector-interaction.js';
import { applySelectionChange as commitSelection, clearSelection, deselect, getConnectorRoute, getSelection, removeConnector, select, selectConnector } from './diagram-connector-selection.js';
import { getDiagramHost } from './diagram-host.js';
import type { SelectionSource } from './diagram-types.js';

export class DiagramBaseConnectorSelection extends DiagramBaseConnectorInteraction {
  /** Removes a connector and fires `war-connector-remove`. */
  removeConnector(id: string): boolean { return removeConnector(getDiagramHost(this), id); }

  /**
   * The drawn route of a connector: its points, path data and the position
   * and direction of both ends.
   */
  getConnectorRoute(id: string): DiagramRoute | undefined { return getConnectorRoute(getDiagramHost(this), id); }

  /** Selects a connector; `add` keeps or toggles the current selection. */
  selectConnector(id: string, options: { add?: boolean; source?: SelectionSource } = {},): void { selectConnector(getDiagramHost(this), id, options); }

  /** Deselects every node and connector. */
  clearSelection(source: SelectionSource = 'api'): void { clearSelection(getDiagramHost(this), source); }

  /** Every selected node and connector id. */
  getSelection(): string[] { return getSelection(getDiagramHost(this)); }

  /** Replaces the selection. Unknown ids are ignored; works in every selectionMode. */
  select(ids: readonly string[], source: SelectionSource = 'api'): void { select(getDiagramHost(this), ids, source); }

  /** Removes ids from the selection. */
  deselect(ids: readonly string[], source: SelectionSource = 'api'): void { deselect(getDiagramHost(this), ids, source); }

  /**
   * Single place where the selection changes: computes what was added and
   * removed, skips the event when nothing changed and announces the count.
   */
  private commitSelection(nodeIds: readonly string[], connectorIds: readonly string[], source: SelectionSource,): boolean { return commitSelection(getDiagramHost(this), nodeIds, connectorIds, source); }
}
