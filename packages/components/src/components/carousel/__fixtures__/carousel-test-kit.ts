import '../war-carousel.js';
import type { WarCarousel } from '../war-carousel.js';

/** Creates a connected carousel with plain text slides. */
export async function makeCarousel(
  props: Partial<WarCarousel> = {},
  count = 4,
  withImages = false,
): Promise<WarCarousel> {
  const element = document.createElement('war-carousel');
  element.label = 'Photos';
  Object.assign(element, props);
  for (let i = 0; i < count; i++) {
    const slide = document.createElement('div');
    if (withImages) {
      const image = document.createElement('img');
      image.setAttribute('data-src', `/img-${i}.png`);
      image.setAttribute('alt', `Image ${i}`);
      slide.append(image);
    } else slide.textContent = `Slide ${i + 1}`;
    element.append(slide);
  }
  document.body.append(element);
  await settleCarousel(element);
  return element;
}

/** Waits for renders, lazy features and timers to settle. */
export async function settleCarousel(el: WarCarousel): Promise<void> {
  for (let round = 0; round < 3; round++) {
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
}

/** The element the carousel listens on for keyboard and pointer events. */
export const rootOf = (el: WarCarousel): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('[part~="root"]')!;

/** Builds a pointer event with coordinates. */
export function pointerAt(
  type: string,
  x: number,
  id = 1,
  pointerType = 'mouse',
): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    composed: true,
    clientX: x,
    clientY: 0,
    pointerId: id,
    pointerType,
    button: 0,
  });
}
