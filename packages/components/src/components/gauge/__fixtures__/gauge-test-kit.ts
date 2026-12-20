import '../war-gauge.js';
import type { WarGauge } from '../war-gauge.js';

/** Creates a connected gauge with a value of 40. */
export async function makeGauge(
  props: Partial<WarGauge> = {},
): Promise<WarGauge> {
  const element = document.createElement('war-gauge');
  Object.assign(element, { value: 40, animated: false }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

/** Counts the shadow DOM elements of a part. */
export const countPart = (el: WarGauge, part: string): number =>
  el.shadowRoot!.querySelectorAll(`[part~="${part}"]`).length;

/** Builds a pointer event with coordinates. */
export function pointerAt(type: string, x: number, y: number): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    composed: true,
    clientX: x,
    clientY: y,
    button: 0,
    pointerId: 1,
  });
}
