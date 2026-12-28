/**
 * The handles that slide a connector's end along the border of its node, with
 * the pointer or the arrow keys. Part of `connectorEditing`.
 */
import type {
  DiagramConnector,
  DiagramEndpoint,
  DiagramNode,
  DiagramPoint,
} from '@warlockcode/warui-core/diagram/model';
import { svg } from 'lit';
import type { DiagramHost } from './diagram-host.js';

export type ConnectorEnd = 'source' | 'target';
export interface BorderPlace {
  side: 'top' | 'right' | 'bottom' | 'left';
  offset: number;
}

/** A place along a side, kept from 0 to 1 and to two decimals. */
const getClampedOffset = (value: number) =>
  Math.round(Math.min(1, Math.max(0, value)) * 100) / 100;

/** The place on the border of a node that is closest to a point. */
export function getBorderPlace(
  node: DiagramNode,
  at: DiagramPoint,
): BorderPlace {
  const x = Math.min(node.width, Math.max(0, at.x - node.x));
  const y = Math.min(node.height, Math.max(0, at.y - node.y));
  const distances = {
    top: y,
    right: node.width - x,
    bottom: node.height - y,
    left: x,
  };
  const side = (Object.keys(distances) as BorderPlace['side'][]).reduce(
    (best, next) => (distances[next] < distances[best] ? next : best),
  );
  const along =
    side === 'top' || side === 'bottom' ? x / node.width : y / node.height;
  return { side, offset: getClampedOffset(along) };
}

/** Where the end sits now, read from the drawn route. */
function getEndPlace(
  host: DiagramHost,
  connector: DiagramConnector,
  end: ConnectorEnd,
): BorderPlace | undefined {
  const node = host.model.getNode(connector[end].nodeId);
  const route = host.getConnectorRoute(connector.id);
  return node && route ? getBorderPlace(node, route[end]) : undefined;
}

/** The place an arrow key moves an end to: along its side, or to the side the arrow names. */
export function getKeyPlace(
  place: BorderPlace,
  key: string,
  step: number,
): BorderPlace | undefined {
  const arrow = /^Arrow(Up|Down|Left|Right)$/.exec(key)?.[1];
  if (!arrow) return undefined;
  const flat = place.side === 'top' || place.side === 'bottom';
  const along = flat
    ? arrow === 'Left' || arrow === 'Right'
    : arrow === 'Up' || arrow === 'Down';
  if (along)
    return {
      ...place,
      offset: getClampedOffset(
        place.offset + (arrow === 'Left' || arrow === 'Up' ? -step : step),
      ),
    };
  const sides = {
    Up: 'top',
    Down: 'bottom',
    Left: 'left',
    Right: 'right',
  } as const;
  return { side: sides[arrow as keyof typeof sides], offset: place.offset };
}

/** Handles for both ends of a selected connector; ends bound to a port keep their port. */
export function renderEndHandles(
  host: DiagramHost,
  connector: DiagramConnector,
) {
  const route = host.getConnectorRoute(connector.id);
  if (!route) return '';
  return (['source', 'target'] as const).map((end) => {
    const endpoint: DiagramEndpoint = connector[end];
    if (endpoint.portId !== undefined) return '';
    const label = host.extras.getText(
      `end.${end}`,
      `Slide the ${end} end of connector ${connector.id}`,
      { id: connector.id },
    );
    return svg`<circle class="war-end" part="end-handle" cx=${route[end].x} cy=${route[end].y} r="6" tabindex="0" role="button" aria-label=${label} data-connector-id=${connector.id} data-end=${end}></circle>`;
  });
}

/** The connector with one end moved to a place on the border. */
export function getMovedEnd(
  connector: DiagramConnector,
  end: ConnectorEnd,
  place: BorderPlace,
): DiagramConnector {
  return {
    ...connector,
    [end]: { ...connector[end], side: place.side, offset: place.offset },
  };
}

/** The place an arrow key on an end handle asks for. */
export function getEndKeyPlace(
  host: DiagramHost,
  connector: DiagramConnector,
  end: ConnectorEnd,
  event: KeyboardEvent,
): BorderPlace | undefined {
  const place = getEndPlace(host, connector, end);
  return place && getKeyPlace(place, event.key, event.shiftKey ? 0.01 : 0.05);
}
