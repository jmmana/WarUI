// Code that cannot be downloaded leaves the sparkline usable.
import { afterEach, expect, it, vi } from 'vitest';
import { countIn, makeSparkline } from './__fixtures__/sparkline-test-kit.js';

vi.mock('./features/tooltip.js', () => {
  throw new Error('offline');
});
vi.mock('./features/renderer.js', () => {
  throw new Error('offline');
});
vi.mock('./sparkline-sonify.js', () => {
  throw new Error('offline');
});

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const data = [3, 7, 2, 9, 4];

it('keeps moving the active point without a tooltip', async () => {
  const el = await makeSparkline({ data, interactive: true });
  el.setActive(1);
  await vi.dynamicImportSettled();
  await expect(el.updateComplete).resolves.toBeDefined();
  expect(countIn(el, '[part="tooltip"]')).toBe(0);
  el.setActive(2);
  await expect(el.updateComplete).resolves.toBeDefined();
  expect(el.activeIndex).toBe(2);
});

it('draws in SVG when the canvas code fails', async () => {
  const el = await makeSparkline({ data, renderer: 'canvas' });
  await vi.waitFor(() => expect(countIn(el, 'canvas')).toBe(0));
  expect(countIn(el, 'svg path')).toBeGreaterThan(0);
});

it('resolves play() with 0 and closes the context', async () => {
  const closed = vi.fn(() => Promise.resolve());
  vi.stubGlobal(
    'AudioContext',
    class {
      readonly resume = () => Promise.resolve();
      readonly close = closed;
    },
  );
  const el = await makeSparkline({ data });
  await expect(el.play()).resolves.toBe(0);
  expect(closed).toHaveBeenCalledTimes(1);
});
