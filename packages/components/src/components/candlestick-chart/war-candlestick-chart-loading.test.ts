import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFeatures } from '../../base/features.js';
import { WarCandlestickChart } from './war-candlestick-chart.js';

const chart = WarCandlestickChart as unknown as { features: WarFeatures };
const original = chart.features;
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

/** Holds the `transforms` chunk back until the test lets it arrive or fail. */
function holdChunk() {
  let settle: (isLoaded: boolean) => void = () => undefined;
  const feature = original['transforms']!;
  const load = vi.fn(
    () =>
      new Promise<object>((resolve, reject) => {
        settle = (isLoaded) =>
          isLoaded ? resolve(feature.load()) : reject(new Error('offline'));
      }),
  );
  chart.features = { ...original, transforms: { ...feature, load } };
  return { load, settle: (isLoaded: boolean) => settle(isLoaded) };
}

const data = Array.from({ length: 30 }, (_, i) => ({
  time: new Date(Date.UTC(2026, 0, 5 + i)).toISOString(),
  open: 100 + i,
  high: 104 + i,
  low: 97 + i,
  close: 102 + i,
  volume: 100,
}));

async function mount(props: Partial<WarCandlestickChart> = {}) {
  const element = new WarCandlestickChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await tick();
  return element;
}

afterEach(() => {
  chart.features = original;
  document.body.replaceChildren();
});

const shapes = (element: WarCandlestickChart) => element.shadowRoot!.querySelectorAll('.shape').length;
const state = (element: WarCandlestickChart) =>
  element.shadowRoot!.querySelector('[part~="state"]')?.getAttribute('part');

describe('war-candlestick-chart while its transforms chunk loads', () => {
  it('keeps an empty plot, without a message, then draws', async () => {
    const chunk = holdChunk();
    const element = await mount({ timeframe: 'week' });
    expect(element.shadowRoot!.querySelector('svg[part="svg"]')).not.toBeNull();
    expect(state(element)).toBeUndefined();
    expect(shapes(element)).toBe(0);
    chunk.settle(true);
    await element.updateComplete;
    expect(shapes(element)).toBeGreaterThan(0);
  });

  it('shows the empty state on failure and asks again for new data', async () => {
    const chunk = holdChunk();
    const element = await mount({ timeframe: 'week' });
    chunk.settle(false);
    await tick();
    expect(state(element)).toBe('state empty');
    expect(chunk.load).toHaveBeenCalledTimes(1);
    element.data = [...data];
    await tick();
    expect(chunk.load).toHaveBeenCalledTimes(2);
    chunk.settle(true);
    await element.updateComplete;
    expect(shapes(element)).toBeGreaterThan(0);
  });
});
