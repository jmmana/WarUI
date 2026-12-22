import type { DiagramRoute, getDiagramPointAlongRoute, routeDiagramConnector } from '@warlockcode/warui-core/diagram/edges';
import type { DiagramConnectorLabel, DiagramRect } from '@warlockcode/warui-core/diagram/model';

/** The core functions the routing feature receives from the renderer. */
export interface RoutingTools {
  routeDiagramConnector: typeof routeDiagramConnector;
  getDiagramPointAlongRoute: typeof getDiagramPointAlongRoute;
}

/** Places tried along the route, as fractions of its length. */
const FRACTIONS = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.15, 0.85, 0.1, 0.9];
const CHARACTER_WIDTH = 7;
const LABEL_HEIGHT = 16;

/** Area a horizontal label covers when it sits at a fraction of the route. */
function measureLabelBox(label: DiagramConnectorLabel, route: Pick<DiagramRoute, 'path'>, fraction: number, pointAlong: RoutingTools['getDiagramPointAlongRoute']): DiagramRect {
  const at = pointAlong(route, fraction);
  const offset = label.offset ?? 0;
  const width = label.text.length * CHARACTER_WIDTH + 8;
  return {
    x: at.x - Math.sin(at.angle) * offset - width / 2,
    y: at.y + Math.cos(at.angle) * offset - LABEL_HEIGHT / 2,
    width,
    height: LABEL_HEIGHT,
  };
}

/** Number of nodes a box overlaps. */
function computeOverlaps(box: DiagramRect, nodes: readonly DiagramRect[]): number {
  return nodes.filter(
    (n) => box.x < n.x + n.width && box.x + box.width > n.x && box.y < n.y + n.height && box.y + box.height > n.y,
  ).length;
}

/**
 * The position along the route where a label overlaps the fewest nodes; ties
 * go to the place closest to the label's own `position`.
 */
export function resolveClearLabelPosition(
  label: DiagramConnectorLabel,
  route: Pick<DiagramRoute, 'path'>,
  nodes: readonly DiagramRect[],
  pointAlong: RoutingTools['getDiagramPointAlongRoute'],
): number {
  const wanted = label.position ?? 0.5;
  const candidates = [wanted, ...[...FRACTIONS].sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))];
  let best = wanted;
  let fewest = Infinity;
  for (const fraction of candidates) {
    const count = computeOverlaps(measureLabelBox(label, route, fraction, pointAlong), nodes);
    if (count < fewest) [best, fewest] = [fraction, count];
    if (!fewest) break;
  }
  return best;
}
