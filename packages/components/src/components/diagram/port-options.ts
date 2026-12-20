import type { TemplateResult } from 'lit';
import type { PortRef } from '@warlockcode/warui-core/diagram/ports';
import type { DiagramNode, DiagramPort } from '@warlockcode/warui-core/diagram/model';


/** Port options, set as `transformOptions.ports`. Ports render only when this object exists. */
export interface DiagramPortOptions {
  /** Default visibility for ports that set none. */
  visibility?: 'always' | 'hover' | 'selected' | 'connecting' | 'hidden';
  showLabels?: boolean;
  /** Dragging from a port creates connectors. */
  connect?: boolean;
  /** Distance in model units within which a drag snaps to a port. */
  magnetRadius?: number;
  /** Highlight valid and invalid targets while dragging. */
  highlightTargets?: boolean;
  validate?: (from: PortRef, to: PortRef) => string | undefined;
  /** Keyboard: P on a selected node walks its ports; Enter starts and completes a connection. */
  keyboard?: boolean;
  /** Spread connectors that share a port sideways. */
  fan?: boolean;
  /** Custom port drawing; return an SVG template centred on (0, 0). */
  render?: (port: DiagramPort, node: DiagramNode) => TemplateResult;
  /** What to do with connectors of a removed port. */
  removePolicy?: 'remove' | 'block';
  /** Shift+drag from a connected port moves that connector's end; `allowDetachToFloating` lets a drop on empty canvas detach it. */
  reconnect?: { allowDetachToFloating?: boolean };
  /** Dropping a connection on a node boundary creates a port there; unused dynamic ports are removed with their last connector. */
  dynamicPorts?: boolean;
  /** Simplify ports at low zoom (`simple` draws bare dots without labels, `hidden` draws none). */
  levelOfDetail?: { simple?: number; hidden?: number };
  /** Use a spatial index for snapping once the diagram has more nodes than this. Default 200. */
  spatialIndexThreshold?: number;
}
