import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFeatures } from '../../base/features.js';
import { WarHeatmap } from './war-heatmap.js';

const chart = WarHeatmap as unknown as { features: WarFeatures };
const original = chart.features;
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

/** Holds the `variant` chunk back until the test lets it arrive or fail. */
function holdChunk() {
  let settle: (isLoaded: boolean) => void = () => undefined;
  const feature = original['variant']!;
  const load = vi.fn(
    () =>
      new Promise<object>((resolve, reject) => {
        settle = (isLoaded) =>
          isLoaded ? resolve(feature.load()) : reject(new Error('offline'));
      }),
  );
  chart.features = { ...original, variant: { ...feature, load } };
  return { load, settle: (isLoaded: boolean) => settle(isLoaded) };
}

const data = [
  { x: 'a', y: 'r', value: 2 },
  { x: 'b', y: 's', value: 4 },
  { x: 'c', y: 'r', value: 9 },
];

async function mount(props: Partial<WarHeatmap> = {}) {
  const element = new WarHeatmap();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await tick();
  return element;
}

afterEach(() => {
  chart.features = original;
  document.body.replaceChildren();
});

const shapes = (element: WarHeatmap) => element.shadowRoot!.querySelectorAll('.shape').length;
const state = (element: WarHeatmap) =>
  element.shadowRoot!.querySelector('[part~="state"]')?.getAttribute('part');

describe('war-heatmap while its variant chunk loads', () => {
  it('keeps an empty plot, without a message, then draws', async () => {
    const chunk = holdChunk();
    const element = await mount({ variant: 'density' });
    expect(element.shadowRoot!.querySelector('svg[part="svg"]')).not.toBeNull();
    expect(state(element)).toBeUndefined();
    expect(shapes(element)).toBe(0);
    chunk.settle(true);
    await element.updateComplete;
    expect(shapes(element)).toBeGreaterThan(0);
  });

  it('shows the empty state on failure and asks again for new data', async () => {
    const chunk = holdChunk();
    const element = await mount({ variant: 'density' });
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
