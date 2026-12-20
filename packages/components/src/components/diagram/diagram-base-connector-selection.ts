import type { DiagramRoute } from '@warlockcode/warui-core/diagram/edges';
import { DiagramBaseConnectorInteraction } from './diagram-base-connector-interaction.js';
import { closeSelection, getDeselect, getConnectorRoute, getSelection, removeConnector, setSrc, setConnector } from './diagram-connector-selection.js';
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
  selectConnector(id: string, options: { add?: boolean; source?: SelectionSource } = {},): void { setConnector(getDiagramHost(this), id, options); }

  /** Deselects every node and connector. */
  clearSelection(source: SelectionSource = 'api'): void { closeSelection(getDiagramHost(this), source); }

  /** Every selected node and connector id. */
  getSelection(): string[] { return getSelection(getDiagramHost(this)); }

  /** Replaces the selection. Unknown ids are ignored; works in every selectionMode. */
  select(ids: readonly string[], source: SelectionSource = 'api'): void { setSrc(getDiagramHost(this), ids, source); }

  /** Removes ids from the selection. */
  deselect(ids: readonly string[], source: SelectionSource = 'api'): void { getDeselect(getDiagramHost(this), ids, source); }
}
