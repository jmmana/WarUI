import { type DiagramArrange,type DiagramLayer } from '@warlockcode/warui-core/diagram/layers';
import type { DiagramValidationIssue } from '@warlockcode/warui-core/diagram/serialization';
import { DiagramBaseKeyboardZoom } from './diagram-base-keyboard-zoom.js';
import { getDiagramHost } from './diagram-host.js';
import { addLayer,arrange,bringForward,bringToFront,changeLayers,exportSql,getNodeLayer,layers,loadFromJSON,moveLayer,moveToLayer,removeLayer,renameLayer,sendBackward,sendToBack,setLayerLocked,setLayerOpacity,setLayerVisible,setLayers,setNodeLocked } from './diagram-layers.js';

export class DiagramBaseLayers extends DiagramBaseKeyboardZoom {
  /**
   * Validates and loads a document (text or parsed object). On errors nothing
   * changes, `war-load-error` fires and the list of errors, each with its JSON
   * path, is returned. `merge` adds the nodes and connectors whose ids are
   * not used yet; `replace` (default) swaps the whole diagram.
   */
  loadFromJSON(doc: string | object, options: { mode?: 'replace' | 'merge'; strict?: boolean } = {},): { ok: boolean; errors: DiagramValidationIssue[] } { return loadFromJSON(getDiagramHost(this), doc, options); }

  /** The layers, bottom first; the default layer is always there (A11-F01). */
  get layers(): readonly DiagramLayer[] { return layers(getDiagramHost(this)); }

  set layers(value: readonly Partial<DiagramLayer>[] | undefined) { setLayers(getDiagramHost(this), value); }

  private changeLayers(event: string, detail: Record<string, unknown>, next: () => DiagramLayer[],): boolean { return changeLayers(getDiagramHost(this), event, detail, next); }

  /** Adds a named layer on top (A11-F02). */
  addLayer(id: string, name?: string): boolean { return addLayer(getDiagramHost(this), id, name); }

  renameLayer(id: string, name: string): boolean { return renameLayer(getDiagramHost(this), id, name); }

  /** Deletes a layer; its nodes move to the default layer. */
  removeLayer(id: string): boolean { return removeLayer(getDiagramHost(this), id); }

  setLayerVisible(id: string, visible: boolean): boolean { return setLayerVisible(getDiagramHost(this), id, visible); }

  setLayerLocked(id: string, locked: boolean): boolean { return setLayerLocked(getDiagramHost(this), id, locked); }

  setLayerOpacity(id: string, opacity: number): boolean { return setLayerOpacity(getDiagramHost(this), id, opacity); }

  /** Moves a layer in the stack; index 0 is the bottom (A11-F08). */
  moveLayer(id: string, index: number): boolean { return moveLayer(getDiagramHost(this), id, index); }

  /** Assigns nodes to a layer (A11-F06). */
  moveToLayer(ids: readonly string[], layerId: string): number { return moveToLayer(getDiagramHost(this), ids, layerId); }

  /** Locks or unlocks single nodes (A11-F13). */
  setNodeLocked(ids: readonly string[], locked: boolean): void { setNodeLocked(getDiagramHost(this), ids, locked); }

  /** Layer id a node belongs to. */
  getNodeLayer(id: string): string | undefined { return getNodeLayer(getDiagramHost(this), id); }

  /**
   * Changes the stacking of the selection, or of `ids` (A11-F09 to F11, F20).
   * Nodes of a container (`data.parent`) only move among their siblings.
   */
  arrange(action: DiagramArrange, ids: readonly string[] = getDiagramHost(this).selectedIds): boolean { return arrange(getDiagramHost(this), action, ids); }

  bringForward(ids?: readonly string[]): boolean { return bringForward(getDiagramHost(this), ids); }

  sendBackward(ids?: readonly string[]): boolean { return sendBackward(getDiagramHost(this), ids); }

  bringToFront(ids?: readonly string[]): boolean { return bringToFront(getDiagramHost(this), ids); }

  sendToBack(ids?: readonly string[]): boolean { return sendToBack(getDiagramHost(this), ids); }

  exportSql(): string { return exportSql(getDiagramHost(this)); }
}
