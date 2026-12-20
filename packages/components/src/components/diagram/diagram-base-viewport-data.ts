import { type DiagramConnector,type DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { type DiagramNodeInput } from '@warlockcode/warui-core/diagram/shapes';
import { type DiagramViewportState } from '@warlockcode/warui-core/diagram/viewport';
import { DiagramBaseTableEditor } from './diagram-base-table-editor.js';
import { getDiagramHost } from './diagram-host.js';
import { applyBoundData,connectors,fitToContent,fitToSelection,nodes,panBy,rebindData,rebuildModel,setConnectors,setData,setNodes,setViewport,zoomAt,zoomIn,zoomOut } from './diagram-viewport-data.js';

export class DiagramBaseViewportData extends DiagramBaseTableEditor {
  setViewport(viewport: DiagramViewportState, options: { recordHistory?: boolean; animate?: boolean; forceMotion?: boolean; } = {},): void { setViewport(getDiagramHost(this), viewport, options); }

  panBy(deltaX: number, deltaY: number): void { panBy(getDiagramHost(this), deltaX, deltaY); }

  zoomAt(zoom: number, x = getDiagramHost(this).viewport.width / 2, y = getDiagramHost(this).viewport.height / 2,): void { zoomAt(getDiagramHost(this), zoom, x, y); }

  zoomIn(): void { zoomIn(getDiagramHost(this)); }

  zoomOut(): void { zoomOut(getDiagramHost(this)); }

  fitToContent(): void { fitToContent(getDiagramHost(this)); }

  fitToSelection(): void { fitToSelection(getDiagramHost(this)); }

  /**
   * Nodes of the diagram. Assigning an array replaces the model; only `id` is
   * required, the rest takes defaults.
   */
  get nodes(): DiagramNode[] { return nodes(getDiagramHost(this)); }

  set nodes(value: readonly DiagramNodeInput[]) { setNodes(getDiagramHost(this), value); }

  /** Connectors of the diagram. Those naming a missing node are left out. */
  get connectors(): DiagramConnector[] { return connectors(getDiagramHost(this)); }

  set connectors(value: readonly DiagramConnector[]) { setConnectors(getDiagramHost(this), value); }

  /**
   * Draws the diagram from plain records. `nodeFields` and `edgeFields` name the
   * properties to read. Existing nodes are reconciled by key (see `reconcile`).
   * Fires `war-data-bound` once and, when the diagram already had nodes,
   * `war-data-reconciled`.
   */
  setData(nodes: readonly Record<string, unknown>[], edges: readonly Record<string, unknown>[] = [],): void { setData(getDiagramHost(this), nodes, edges); }

  /** Reads the last data given to `setData()` again, for example after `nodeFields` changed. */
  rebindData(): void { rebindData(getDiagramHost(this)); }

  private applyBoundData(): void { applyBoundData(getDiagramHost(this)); }

  private rebuildModel(): void { rebuildModel(getDiagramHost(this)); }
}
