import '../war-dashboard-layout.js';
import type { WarDashboardLayout } from '../war-dashboard-layout.js';

/** Creates a connected dashboard layout with three panels. */
export async function makeDashboard(
  props: Partial<WarDashboardLayout> = {},
  width = 1200,
): Promise<WarDashboardLayout> {
  const el = document.createElement(
    'war-dashboard-layout',
  ) as WarDashboardLayout;
  el.containerWidth = width;
  el.items = [
    { id: 'a', x: 0, y: 0, w: 4, h: 2, title: 'A' },
    { id: 'b', x: 4, y: 0, w: 4, h: 2, title: 'B' },
    { id: 'c', x: 8, y: 0, w: 4, h: 2, title: 'C', hiddenAt: ['xs', 'sm'] },
  ];
  Object.assign(el, props);
  document.body.append(el);
  await settleDashboard(el);
  return el;
}

/** Waits for lazy features and re-renders to finish. */
export async function settleDashboard(el: WarDashboardLayout): Promise<void> {
  for (let round = 0; round < 3; round++) {
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

/** Builds a pointer event with the fields the layout reads. */
export function pointerEvent(
  type: string,
  x: number,
  y: number,
  pointerType = 'mouse',
): PointerEvent {
  const event = new Event(type, { bubbles: true }) as unknown as PointerEvent;
  Object.defineProperties(event, {
    button: { value: 0 },
    pointerType: { value: pointerType },
    pointerId: { value: 1 },
    clientX: { value: x },
    clientY: { value: y },
  });
  return event;
}
