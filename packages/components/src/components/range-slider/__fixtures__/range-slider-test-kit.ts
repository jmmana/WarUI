import '../war-range-slider.js';
import type { WarRangeSlider } from '../war-range-slider.js';

/** Creates a connected range slider from attributes and properties. */
export async function makeRange(
  attributes: Record<string, string> = {},
  props: Partial<WarRangeSlider> = {},
): Promise<WarRangeSlider> {
  const element = document.createElement(
    'war-range-slider',
  ) as WarRangeSlider;
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  Object.assign(element, props);
  document.body.append(element);
  await settleRange(element);
  return element;
}

/** Waits for renders and lazy features. */
export async function settleRange(el: WarRangeSlider): Promise<void> {
  for (let round = 0; round < 3; round++) {
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

/** The thumb elements. */
export const thumbsOf = (el: WarRangeSlider): HTMLElement[] => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role=slider]'),
];

/** Gives the track a size so pointer positions map to values. */
export function sizeTrack(el: WarRangeSlider, width = 200): HTMLElement {
  const track = el.shadowRoot!.querySelector<HTMLElement>('.track')!;
  track.getBoundingClientRect = () =>
    ({
      left: 0,
      right: width,
      top: 0,
      bottom: 10,
      width,
      height: 10,
      x: 0,
      y: 0,
    }) as DOMRect;
  return track;
}

/** Builds a pointer event with coordinates. */
export function pointerAt(type: string, x: number): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    composed: true,
    clientX: x,
    clientY: 5,
    button: 0,
    pointerId: 1,
  });
}
