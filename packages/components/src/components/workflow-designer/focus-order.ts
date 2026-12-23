/** Where the keys take the focus when the connections, or the order, decide. */
import type {
  WorkflowDirection,
  WorkflowValue,
} from '@warlockcode/warui-core/workflow-designer/types';

/** The steps after and before one, in the order of the connections. */
export function getNeighbours(flow: WorkflowValue, id: string) {
  const next: string[] = [];
  const previous: string[] = [];
  for (const { from, to } of flow.connections) {
    if (from === null || to === null || from === to) continue;
    if (from === id) next.push(to);
    if (to === id) previous.push(from);
  }
  return { next, previous };
}

/**
 * The step an arrow reaches along the connections: with the flow, against it,
 * or across to another step that comes from the same one.
 */
export function getGraphTarget(
  flow: WorkflowValue,
  id: string,
  direction: WorkflowDirection,
  isHorizontal: boolean,
): string | undefined {
  const [back, ahead] = isHorizontal ? ['left', 'right'] : ['up', 'down'];
  const { next, previous } = getNeighbours(flow, id);
  if (direction === ahead) return next[0];
  if (direction === back) return previous[0];
  const [parent] = previous;
  if (parent === undefined) return undefined;
  const siblings = getNeighbours(flow, parent).next;
  const step = direction === 'left' || direction === 'up' ? -1 : 1;
  return siblings[siblings.indexOf(id) + step];
}

interface Place {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

/** The place nearest to where a step was. */
export function getNearest(
  places: readonly Place[],
  from: Place,
): string | undefined {
  const distance = (place: Place) =>
    Math.hypot(place.x - from.x, place.y - from.y);
  return [...places].sort((a, b) => distance(a) - distance(b))[0]?.id;
}
