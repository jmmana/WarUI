/** The serializable shape of a connector and of its ends, decorators and labels. */
import type { DiagramJsonValue, DiagramPoint } from './model.js';

export interface DiagramEndpoint {
  nodeId: string;
  portId?: string;
  /**
   * Side of the node the connector attaches to; `auto` picks it from where
   * both nodes are. Applied by `war-diagram` with `connector-editing`.
   */
  side?: 'top' | 'right' | 'bottom' | 'left' | 'auto';
  /**
   * Place along `side`, from 0 (left or top) to 1. Without it the end sits in
   * the middle, or at the height of its port.
   */
  offset?: number;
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
  /**
   * Blends the line from the source colour to the target colour: `true` takes
   * the colours of the two nodes, or give both.
   */
  strokeGradient?: boolean | { from: string; to: string };
}

export interface DiagramConnectorLabel {
  text: string;
  /** Fraction of the route length, 0 at the source and 1 at the target. */
  position?: number;
  /**
   * Slides the label along the route to where it covers the fewest nodes.
   * Defaults to the diagram's `connectorEditing`.
   */
  avoidNodes?: boolean;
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
