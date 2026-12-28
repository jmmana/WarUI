import type {
  DiagramConnector,
  DiagramNode,
  DiagramPort,
} from '@warlockcode/warui-core/diagram/model';
import {
  portAccessibleName,
  portConnectionCount,
} from '@warlockcode/warui-core/diagram/ports';
import type { TransformHost } from './transform-controller.js';

type PortTextHost = TransformHost & {
  model: { connectors: DiagramConnector[] };
};

/** Name of a port with its direction and connection count. */
export function getPortText(
  host: PortTextHost,
  node: DiagramNode,
  port: DiagramPort,
): string {
  const { connectors } = host.model;
  const direction =
    port.direction === 'input' || port.direction === 'output'
      ? port.direction
      : 'port';
  return host.extras.getText(
    'port.name',
    portAccessibleName(node, port, connectors),
    {
      port: port.label ?? port.id,
      direction: host.extras.getText(`port.${direction}`, direction),
      count: portConnectionCount(connectors, node.id, port.id),
    },
  );
}
