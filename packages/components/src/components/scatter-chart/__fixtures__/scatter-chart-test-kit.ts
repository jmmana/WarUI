import { WarScatterChart } from '../war-scatter-chart.js';

/** A small spread of points used by the overlay tests. */
export const spread = Array.from({ length: 24 }, (_, index) => ({
  label: `p${index}`,
  x: index,
  y: (index * 7) % 11,
  size: 1 + (index % 5),
  group: index % 2 ? 'odd' : 'even',
}));

/** Mounts a scatter chart with animation off and waits for lazy features. */
export async function mountScatter(
  props: Partial<WarScatterChart> = {},
): Promise<WarScatterChart> {
  const element = new WarScatterChart();
  Object.assign(element, { data: spread, noAnimation: true }, props);
  document.body.append(element);
  for (let round = 0; round < 3; round++) {
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return element;
}

/** Builds a pointer event with the fields the chart reads. */
export function pointerEvent(
  type: string,
  x: number,
  y: number,
  buttons = 1,
): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    composed: true,
    clientX: x,
    clientY: y,
    buttons,
    pointerId: 1,
  });
}
