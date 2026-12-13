import type { DiagramNodeLabel } from './labels.js';
import type { DiagramNodeStyle } from './style.js';

/** JSON-compatible value stored by a diagram. */
export type DiagramJsonValue =
  | null
  | boolean
  | number
  | string
  | DiagramJsonValue[]
  | { [key: string]: DiagramJsonValue };

export interface DiagramPoint {
  x: number;
  y: number;
}

export interface DiagramRect extends DiagramPoint {
  width: number;
  height: number;
}

export type DiagramPortDirection = 'input' | 'output' | 'bidirectional';

export interface DiagramPort {
  id: string;
  /** Position in node-local model units. */
  x: number;
  y: number;
  direction?: DiagramPortDirection;
  /** Places the port on a side of the node; `x` and `y` are then computed (see `resolveNodePorts`). */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Position along `side`, from 0 to 1. Ports without one are spread evenly. */
  offset?: number;
  shape?: 'circle' | 'square' | 'diamond' | 'triangle';
  size?: number;
  label?: string;
  /** Maximum number of connectors that may attach to the port. */
  maxConnections?: number;
  /** Connector types: an `output` port only connects to an `input` port accepting its type. */
  portType?: string;
  /** Port types this port accepts; empty or missing accepts all. */
  accepts?: string[];
  /** Name of a port group whose defaults apply (see `DiagramNode.portGroups`). */
  group?: string;
  /** `always` (default), `hover`, `selected`, `connecting` or `hidden`. */
  visibility?: 'always' | 'hover' | 'selected' | 'connecting' | 'hidden';
  data?: Record<string, DiagramJsonValue>;
}

/** A corner radius in model units, or a percentage of the shorter side. */
export type DiagramCornerRadiusValue = number | string;

/** One radius for every corner, or up to four clockwise from the top-left. */
export type DiagramCornerRadius =
  DiagramCornerRadiusValue | DiagramCornerRadiusValue[];

/** Outline of a `path` shape, drawn in its own view box. */
export interface DiagramNodePath {
  d: string;
  /** Defaults to the bounding box of the path. */
  viewBox?: DiagramRect;
  /** Keeps the proportions of the view box and centres the outline. */
  preserveAspectRatio?: boolean;
}

export interface DiagramNode extends DiagramRect {
  id: string;
  type: string;
  /** Name of a registered shape. A missing or unknown name draws a rectangle. */
  shape?: string | null;
  /** Values of the shape's named numeric parameters. */
  shapeParams?: Record<string, number>;
  /** Outline of the `path` shape. */
  path?: DiagramNodePath;
  style?: DiagramNodeStyle;
  /** Named style classes applied in order, see `styleClasses`. */
  classes?: string[];
  /** A disabled node takes the `disabled` state style. */
  disabled?: boolean;
  /** Rotation in degrees (clockwise) about the node centre. */
  rotation?: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  ports?: DiagramPort[];
  /** Shared defaults per `DiagramPort.group`. */
  portGroups?: Record<string, Partial<Omit<DiagramPort, 'id' | 'group'>>>;
  /** Texts of the node; see `diagramNodeLabels`. */
  labels?: DiagramNodeLabel[];
  data?: Record<string, DiagramJsonValue>;
  /** A group frames the nodes whose `parentId` is its id. */
  isGroup?: boolean;
  /** Id of the group this node belongs to. */
  parentId?: string;
  /** A collapsed group hides its descendants and shrinks to the collapsed size. */
  collapsed?: boolean;
}

export interface DiagramEndpoint {
  nodeId: string;
  portId?: string;
}

/** Shape drawn at an end of a connector. */
export type DiagramDecoratorShape =
  | 'none'
  | 'arrow'
  | 'open-arrow'
  | 'triangle'
  | 'diamond'
  | 'open-diamond'
  | 'circle'
  | 'bar'
  | 'crows-foot'
  /** Entity-relationship ends: exactly one, zero or one, zero or many, one or many. */
  | 'er-one'
  | 'er-zero-one'
  | 'er-zero-many'
  | 'er-one-many';

export interface DiagramDecorator {
  shape: DiagramDecoratorShape;
  /** Length in model units before scaling with the stroke. Defaults to 10. */
  size?: number;
  fill?: string;
  stroke?: string;
}

/** Serializable appearance of one connector. */
export interface DiagramConnectorStyle {
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  /** A preset (`solid`, `dashed`, `dotted`, `dash-dot`) or dash lengths. */
  dash?: string | number[];
  lineCap?: 'butt' | 'round' | 'square';
}

export interface DiagramConnectorLabel {
  text: string;
  /** Fraction of the route length, 0 at the source and 1 at the target. */
  position?: number;
  /** Distance from the route, perpendicular to it. */
  offset?: number;
  /** Turns the text to follow the route. */
  rotate?: boolean;
  /** Draws a halo in the surface colour behind the text. Defaults to true. */
  background?: boolean;
}

export interface DiagramConnector {
  id: string;
  source: DiagramEndpoint;
  target: DiagramEndpoint;
  /** Waypoints in model coordinates, between the source and the target. */
  points?: DiagramPoint[];
  /** `straight` (default), `orthogonal`, `bezier` or `polyline`. */
  type?: string;
  /** Radius of the bends of orthogonal and polyline routes. */
  cornerRadius?: number;
  /** Strength of a bezier curve, from 0 to 1. Defaults to 0.5. */
  curvature?: number;
  sourceDecorator?: DiagramDecorator | DiagramDecoratorShape;
  targetDecorator?: DiagramDecorator | DiagramDecoratorShape;
  style?: DiagramConnectorStyle;
  labels?: DiagramConnectorLabel[];
  /** Side a self-loop is drawn on. Defaults to `top`. */
  loopSide?: 'top' | 'right' | 'bottom' | 'left';
  data?: Record<string, DiagramJsonValue>;
}

export interface DiagramModelSnapshot {
  nodes: DiagramNode[];
  connectors: DiagramConnector[];
}

export class DiagramModelError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DiagramModelError';
  }
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value))
    throw new DiagramModelError(`${name} must be a finite number.`);
}

function validateNode(node: DiagramNode): void {
  if (!node.id.trim()) throw new DiagramModelError('Node id cannot be empty.');
  if (!node.type.trim())
    throw new DiagramModelError(`Node ${node.id} needs a type.`);
  for (const key of ['x', 'y', 'width', 'height'] as const)
    assertFinite(node[key], `Node ${node.id} ${key}`);
  if (node.width < 0 || node.height < 0)
    throw new DiagramModelError(
      `Node ${node.id} dimensions cannot be negative.`,
    );
  const portIds = new Set<string>();
  for (const port of node.ports ?? []) {
    if (!port.id.trim())
      throw new DiagramModelError(`Node ${node.id} has an empty port id.`);
    if (portIds.has(port.id))
      throw new DiagramModelError(
        `Node ${node.id} has duplicate port ${port.id}.`,
      );
    assertFinite(port.x, `Port ${node.id}.${port.id} x`);
    assertFinite(port.y, `Port ${node.id}.${port.id} y`);
    if (
      port.direction !== undefined &&
      port.direction !== 'input' &&
      port.direction !== 'output' &&
      port.direction !== 'bidirectional'
    ) {
      throw new DiagramModelError(
        `Port ${node.id}.${port.id} has an invalid direction.`,
      );
    }
    portIds.add(port.id);
  }
}

/** Mutable, framework-independent graph model with defensive snapshots. */
export class DiagramModel {
  private readonly nodeMap = new Map<string, DiagramNode>();
  private readonly connectorMap = new Map<string, DiagramConnector>();

  constructor(snapshot: DiagramModelSnapshot = { nodes: [], connectors: [] }) {
    for (const node of snapshot.nodes) this.addNode(node);
    for (const connector of snapshot.connectors) this.addConnector(connector);
  }

  get nodes(): DiagramNode[] {
    return [...this.nodeMap.values()].map(cloneJson);
  }

  get connectors(): DiagramConnector[] {
    return [...this.connectorMap.values()].map(cloneJson);
  }

  getNode(id: string): DiagramNode | undefined {
    const node = this.nodeMap.get(id);
    return node ? cloneJson(node) : undefined;
  }

  addNode(value: DiagramNode): void {
    const node = cloneJson(value);
    validateNode(node);
    if (this.nodeMap.has(node.id))
      throw new DiagramModelError(`Node ${node.id} already exists.`);
    this.nodeMap.set(node.id, node);
  }

  updateNode(id: string, update: Partial<Omit<DiagramNode, 'id'>>): void {
    const current = this.nodeMap.get(id);
    if (!current) throw new DiagramModelError(`Unknown node ${id}.`);
    const next = { ...current, ...cloneJson(update), id };
    validateNode(next);
    this.nodeMap.set(id, next);
  }

  removeNode(id: string): boolean {
    if (!this.nodeMap.delete(id)) return false;
    for (const [connectorId, connector] of this.connectorMap) {
      if (connector.source.nodeId === id || connector.target.nodeId === id)
        this.connectorMap.delete(connectorId);
    }
    return true;
  }

  addConnector(value: DiagramConnector): void {
    const connector = cloneJson(value);
    if (!connector.id.trim())
      throw new DiagramModelError('Connector id cannot be empty.');
    if (this.connectorMap.has(connector.id))
      throw new DiagramModelError(`Connector ${connector.id} already exists.`);
    this.assertEndpoint(connector.source);
    this.assertEndpoint(connector.target);
    for (const point of connector.points ?? []) {
      assertFinite(point.x, `Connector ${connector.id} point x`);
      assertFinite(point.y, `Connector ${connector.id} point y`);
    }
    this.connectorMap.set(connector.id, connector);
  }

  removeConnector(id: string): boolean {
    return this.connectorMap.delete(id);
  }

  getSnapshot(): DiagramModelSnapshot {
    return { nodes: this.nodes, connectors: this.connectors };
  }

  private assertEndpoint(endpoint: DiagramEndpoint): void {
    const node = this.nodeMap.get(endpoint.nodeId);
    if (!node)
      throw new DiagramModelError(`Unknown endpoint node ${endpoint.nodeId}.`);
    if (
      endpoint.portId !== undefined &&
      !node.ports?.some((port) => port.id === endpoint.portId)
    ) {
      throw new DiagramModelError(
        `Unknown endpoint port ${endpoint.nodeId}.${endpoint.portId}.`,
      );
    }
  }
}

export function createDiagramModel(
  snapshot?: DiagramModelSnapshot,
): DiagramModel {
  return new DiagramModel(snapshot);
}
