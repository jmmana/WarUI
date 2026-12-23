import '../war-sparkline.js';
import type { WarSparkline } from '../war-sparkline.js';

/** Creates a connected sparkline and waits for it to be idle. */
export async function makeSparkline(
  props: Partial<WarSparkline> = {},
): Promise<WarSparkline> {
  const element = document.createElement('war-sparkline');
  Object.assign(element, props);
  document.body.append(element);
  await element.whenIdle();
  return element;
}

/** Counts the shadow DOM elements matching a selector. */
export const countIn = (el: WarSparkline, selector: string): number =>
  el.shadowRoot!.querySelectorAll(selector).length;

/** Builds a pointer event with coordinates. */
export function pointerAt(
  type: string,
  x: number,
  y = 0,
  pointerType = 'mouse',
): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    composed: true,
    clientX: x,
    clientY: y,
    pointerType,
    pointerId: 1,
  });
}
