import { afterEach, describe, expect, it } from 'vitest';
import { mountZoom, settle } from './__fixtures__/zoom-mount.js';

afterEach(() => document.body.replaceChildren());

const wheel = (root: ShadowRoot) => {
  const event = new WheelEvent('wheel', {
    deltaY: -100,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  // happy-dom leaves the pointer out of a wheel event.
  Object.defineProperty(event, 'clientX', { value: 300 });
  Object.defineProperty(event, 'clientY', { value: 100 });
  root.querySelector('svg[part="svg"]')!.dispatchEvent(event);
};

describe('LINE-A10-F06 axis-constrained zoom', () => {
  it('zooms only y in y mode and gives it back on reset', async () => {
    const chart = await mountZoom({ mode: 'y' });
    const before = chart.getViewport()!;
    wheel(chart.shadowRoot!);
    // The axis code arrives on the first y zoom.
    await new Promise((done) => setTimeout(done, 100));
    await settle(chart);
    const after = chart.getViewport()!;
    expect(after.x).toEqual(before.x);
    expect(after.y[1] - after.y[0]).toBeLessThan(before.y[1] - before.y[0]);
    await chart.resetZoom();
    await settle(chart);
    expect(chart.getViewport()!.y).toEqual(before.y);
  });

  it('never changes an axis that is not zoomable', async () => {
    const chart = await mountZoom(
      { mode: 'xy' },
      { yAxis: { zoomable: false } },
    );
    const before = chart.getViewport()!;
    wheel(chart.shadowRoot!);
    await settle(chart);
    expect(chart.getViewport()!.y).toEqual(before.y);
    expect(chart.getViewport()!.x).not.toEqual(before.x);
  });
});
