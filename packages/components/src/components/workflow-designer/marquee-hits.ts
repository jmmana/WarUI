/** What a rectangle on the canvas covers, in the units of the diagram. */
import type { DiagramModel } from '@warlockcode/warui-core/diagram/model';

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The box between two corners, whichever way the pointer went. */
export function computeBox(
  from: { x: number; y: number },
  to: { x: number; y: number },
): Box {
  return {
    x: Math.min(from.x, to.x),
    y: Math.min(from.y, to.y),
    width: Math.abs(to.x - from.x),
    height: Math.abs(to.y - from.y),
  };
}

/** True when the rectangle takes the element: any overlap, or all of it. */
export function isCovered(box: Box, item: Box, contain: boolean): boolean {
  const left = item.x - box.x;
  const top = item.y - box.y;
  if (contain)
    return (
      left >= 0 &&
      top >= 0 &&
      left + item.width <= box.width &&
      top + item.height <= box.height
    );
  return (
    left <= box.width &&
    left + item.width >= 0 &&
    top <= box.height &&
    top + item.height >= 0
  );
}

/** The ids of the steps and, when asked, of the connections covered. */
export function getCovered(
  box: Box,
  model: DiagramModel,
  lines: Iterable<Element>,
  contain: boolean,
): string[] {
  const steps = model.nodes.filter((node) => isCovered(box, node, contain));
  const links = [...lines].flatMap((line) => {
    const path = line.querySelector<SVGPathElement>('.connector');
    const bounds = path?.getBBox?.();
    const id = line.getAttribute('data-connector-id');
    return id && bounds && isCovered(box, bounds, contain) ? [id] : [];
  });
  return [...steps.map((node) => node.id), ...links];
}
