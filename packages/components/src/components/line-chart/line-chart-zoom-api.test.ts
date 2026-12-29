import { afterEach, describe, expect, it } from 'vitest';
import { mountZoom } from './__fixtures__/zoom-mount.js';

afterEach(() => document.body.replaceChildren());

describe('LINE-A10-F11 programmatic viewport', () => {
  it('sets, reads, zooms and pans within the limits', async () => {
    const chart = await mountZoom({});
    chart.setViewport({ x: [60, 20] });
    expect(chart.getViewport()!.x).toEqual([20, 60]);
    chart.zoomBy(2);
    expect(chart.getViewport()!.x).toEqual([30, 50]);
    chart.panBy(1000);
    expect(chart.getViewport()!.x[1]).toBeCloseTo(100.5);
    chart.fitTo({ x: ['c10', 'c20'] });
    expect(chart.getViewport()!.x).toEqual([9.5, 20.5]);
  });

  it('only asks when the app controls the window', async () => {
    const chart = await mountZoom({ controlled: true });
    let asked: unknown;
    chart.addEventListener('war-viewport-change', (event) => {
      asked = (event as CustomEvent<{ viewport: unknown }>).detail.viewport;
    });
    chart.setViewport({ x: [20, 60] });
    expect(chart.viewport).toBeUndefined();
    expect(asked).toEqual({ x: [20, 60] });
  });
});
