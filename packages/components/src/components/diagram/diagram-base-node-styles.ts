import { type DiagramConnector,type DiagramNode,type DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { type DiagramLazyShapeSet,type DiagramNodeInput,type DiagramShapeAnchor } from '@warlockcode/warui-core/diagram/shapes';
import { type DiagramNodeState,type DiagramNodeStyle,type DiagramResolvedStyle } from '@warlockcode/warui-core/diagram/style';
import { DiagramBaseNodeRender } from './diagram-base-node-render.js';
import { getDiagramHost } from './diagram-host.js';
import { addConnector,addNodeClass,completeNode,defineStyleClass,getComputedNodeStyle,getConnector,getNodeStates,getShapeAnchors,getShapeDefaults,highContrastActive,intersectShapeOutline,loadShapeSet,removeNodeClass,resolveStyle,setNodeState,setShapeDefaults,statesOf,updateNode } from './diagram-node-styles.js';

export class DiagramBaseNodeStyles extends DiagramBaseNodeRender {
  private completeNode(input: DiagramNodeInput): DiagramNode { return completeNode(getDiagramHost(this), input); }

  /**
   * Changes a node. Sizes are kept within the node's limits; a new size fires
   * `war-node-resize` and a new shape fires `war-shape-change`.
   */
  updateNode(id: string, update: Partial<Omit<DiagramNode, 'id'>>,): DiagramNode | undefined { return updateNode(getDiagramHost(this), id, update); }

  /** Connection points of a node in model coordinates. */
  getShapeAnchors(id: string): DiagramShapeAnchor[] { return getShapeAnchors(getDiagramHost(this), id); }

  /** Point where a line from the node's centre towards `toward` leaves its outline. */
  intersectShapeOutline(id: string, toward: DiagramPoint): DiagramPoint | null { return intersectShapeOutline(getDiagramHost(this), id, toward); }

  /** Adds or replaces a named style class; every node using it is redrawn. */
  defineStyleClass(name: string, style: DiagramNodeStyle): void { defineStyleClass(getDiagramHost(this), name, style); }

  /** Adds a style class to a node. Returns false for an unknown node. */
  addNodeClass(id: string, name: string): boolean { return addNodeClass(getDiagramHost(this), id, name); }

  /** Removes a style class from a node. Returns false for an unknown node. */
  removeNodeClass(id: string, name: string): boolean { return removeNodeClass(getDiagramHost(this), id, name); }

  /** Sets the default style of a shape; pass `undefined` to clear it. */
  setShapeDefaults(shape: string, style: DiagramNodeStyle | undefined): void { setShapeDefaults(getDiagramHost(this), shape, style); }

  getShapeDefaults(shape: string): DiagramNodeStyle | undefined { return getShapeDefaults(getDiagramHost(this), shape); }

  /** States a node is in, from the weakest to the strongest. */
  getNodeStates(id: string): DiagramNodeState[] { return getNodeStates(getDiagramHost(this), id); }

  /**
   * The style a node is drawn with and the cascade layer each value comes
   * from. Values the theme supplies through CSS are not listed.
   */
  getComputedNodeStyle(id: string,): (DiagramResolvedStyle & { states: DiagramNodeState[] }) | undefined { return getComputedNodeStyle(getDiagramHost(this), id); }

  private statesOf(node: DiagramNode): DiagramNodeState[] { return statesOf(getDiagramHost(this), node); }

  private resolveStyle(node: DiagramNode, states: readonly DiagramNodeState[],): DiagramResolvedStyle { return resolveStyle(getDiagramHost(this), node, states); }

  private get highContrastActive(): boolean { return highContrastActive(getDiagramHost(this)); }

  private setNodeState(kind: 'hoveredId' | 'focusedId', id: string | undefined,): void { setNodeState(getDiagramHost(this), kind, id); }

  private loadShapeSet(set: DiagramLazyShapeSet): void { loadShapeSet(getDiagramHost(this), set); }

  getConnector(id: string): DiagramConnector | undefined { return getConnector(getDiagramHost(this), id); }

  /** Adds a connector between two existing nodes and fires `war-connector-add`. */
  addConnector(connector: DiagramConnector): void { addConnector(getDiagramHost(this), connector); }
}
