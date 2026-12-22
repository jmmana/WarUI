/**
 * Manual connector routing: waypoints, attach sides and labels that keep
 * clear of nodes. Loaded when `connectorEditing` is set.
 * Roadmap: DIAGRAM-A03 (#3793).
 */
import type { DiagramRouteOptions } from '@warlockcode/warui-core/diagram/edges';
import type { DiagramConnector, DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { resolveClearLabelPosition, type RoutingTools } from '../connector-label-place.js';
import { applyAttachSides } from '../connector-sides.js';
import type { DiagramHost } from '../diagram-host.js';

export { createController, styles } from '../connector-editing-controller.js';

/**
 * Routes a connector honouring its sides and waypoints, and moves its labels.
 * `connector` is the renderer's own copy, so its labels may be replaced.
 */
export function computeRoute(
  connector: DiagramConnector,
  source: DiagramNode,
  target: DiagramNode,
  options: DiagramRouteOptions,
  host: DiagramHost,
  // Handed over by the renderer: importing them here would split the first load.
  tools: RoutingTools,
) {
  const attached = applyAttachSides(connector, source, target);
  // Orthogonal and bezier routes ignore waypoints, a polyline goes through them.
  const next = connector.points?.length ? { ...attached.connector, type: 'polyline' } : attached.connector;
  const result = tools.routeDiagramConnector(next, attached.source, attached.target, options);
  connector.labels = connector.labels?.map((label) =>
    (label.avoidNodes ?? host.connectorEditing)
      ? { ...label, position: resolveClearLabelPosition(label, result, host.model.nodes, tools.getDiagramPointAlongRoute) }
      : label,
  );
  return result;
}
