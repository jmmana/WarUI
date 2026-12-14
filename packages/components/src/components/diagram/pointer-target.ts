export type DiagramTargetType = 'node' | 'link' | 'port' | 'column' | 'canvas';

/** What an event target inside the diagram surface refers to. */
export interface DiagramPointerTarget {
  targetType: DiagramTargetType;
  /** Table or node id. */
  nodeId?: string;
  /** Column id when the target is a column row or one of its ports. */
  columnId?: string;
  portId?: string;
  connectorId?: string;
}

/** Column id of a column port id such as `orders.id:r`. */
export function columnIdOfPort(portId: string): string {
  return portId.replace(/:[lr]$/, '');
}

/** Resolves the most specific target: port, column row, node, link, canvas. */
export function resolveDiagramPointerTarget(
  target: Element | null,
): DiagramPointerTarget {
  const port = target?.closest('.er-port');
  const group = target?.closest('.diagram-node');
  const nodeId = group?.getAttribute('data-node-id') ?? undefined;
  if (port && nodeId) {
    const portId = port.getAttribute('data-port-id') ?? '';
    return {
      targetType: 'port',
      nodeId,
      portId,
      columnId: columnIdOfPort(portId),
    };
  }
  const row = target?.closest('.er-row');
  if (row && nodeId)
    return {
      targetType: 'column',
      nodeId,
      columnId: row.getAttribute('data-column-id') ?? undefined,
    };
  if (nodeId) return { targetType: 'node', nodeId };
  const connectorId = target
    ?.closest('.diagram-connector')
    ?.getAttribute('data-connector-id');
  if (connectorId) return { targetType: 'link', connectorId };
  return { targetType: 'canvas' };
}
