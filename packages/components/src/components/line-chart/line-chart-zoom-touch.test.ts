import { afterEach, describe, expect, it } from 'vitest';
import { mountZoom, settle } from './__fixtures__/zoom-mount.js';

afterEach(() => document.body.replaceChildren());

const finger = (target: EventTarget, type: string, id: number, x: number) => {
  const event = new MouseEvent(type, {
    clientX: x,
    bubbles: true,
    composed: true,
  });
  Object.defineProperty(event, 'pointerType', { value: 'touch' });
  Object.defineProperty(event, 'pointerId', { value: id });
  target.dispatchEvent(event);
};

describe('LINE-A10-F05 pinch', () => {
  it('halves the range when the fingers part twice as far', async () => {
    const chart = await mountZoom({ pinch: {} });
    const svgEl = chart.shadowRoot!.querySelector('svg[part="svg"]')!;
    finger(svgEl, 'pointerdown', 1, 250);
    finger(svgEl, 'pointerdown', 2, 350);
    finger(window, 'pointermove', 1, 200);
    finger(window, 'pointermove', 2, 400);
    finger(window, 'pointerup', 1, 200);
    finger(window, 'pointerup', 2, 400);
    await settle(chart);
    const [from, to] = chart.getViewport()!.x;
    expect(to - from).toBeCloseTo(50.5, 0);
    expect((svgEl as SVGElement).style.touchAction).toBe('pan-y');
  });
});
