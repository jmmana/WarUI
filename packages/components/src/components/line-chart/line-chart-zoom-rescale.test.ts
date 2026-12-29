import { afterEach, describe, expect, it } from 'vitest';
import { mountZoom, settle } from './__fixtures__/zoom-mount.js';

afterEach(() => document.body.replaceChildren());

describe('LINE-A10-F10 auto-rescale', () => {
  it('fits y to the window, with padding', async () => {
    const data = Array.from({ length: 101 }, (_, i) => ({
      category: `c${i}`,
      value: i === 90 ? 1000 : 10 + (i % 5),
    }));
    const chart = await mountZoom(
      {},
      {
        data,
        yAxis: { autoRescale: true, rescalePadding: 0.25 },
        viewport: { x: [0, 20] },
      },
    );
    await new Promise((done) => setTimeout(done, 100));
    await settle(chart);
    expect(chart.getViewport()!.y).toEqual([9, 15]);
  });
});
