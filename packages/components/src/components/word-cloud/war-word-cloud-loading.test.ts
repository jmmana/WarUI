import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFeatures } from '../../base/features.js';
import { WarWordCloud } from './war-word-cloud.js';

const chart = WarWordCloud as unknown as { features: WarFeatures };
const original = chart.features;
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

/** Holds the `palette` chunk back until the test lets it arrive or fail. */
function holdChunk() {
  let settle: (isLoaded: boolean) => void = () => undefined;
  const feature = original['palette']!;
  const load = vi.fn(
    () =>
      new Promise<object>((resolve, reject) => {
        settle = (isLoaded) =>
          isLoaded ? resolve(feature.load()) : reject(new Error('offline'));
      }),
  );
  chart.features = { ...original, palette: { ...feature, load } };
  return { load, settle: (isLoaded: boolean) => settle(isLoaded) };
}

const words = [{ text: 'alpha', value: 90 }, { text: 'beta', value: 40 }];

async function mount(props: Partial<WarWordCloud> = {}) {
  const element = new WarWordCloud();
  Object.assign(element, { data: words, noAnimation: true }, props);
  document.body.append(element);
  await tick();
  return element;
}

afterEach(() => {
  chart.features = original;
  document.body.replaceChildren();
});

const styles = (element: WarWordCloud) =>
  [...element.shadowRoot!.querySelectorAll('text.word')].map((word) => word.getAttribute('style'));

describe('war-word-cloud while its palette loads', () => {
  it('shows no word until it has the right colour', async () => {
    const chunk = holdChunk();
    const element = await mount({ palette: 'sequential' });
    expect(styles(element)).toEqual([]);
    chunk.settle(true);
    await element.updateComplete;
    expect(styles(element)).toHaveLength(2);
    expect(styles(element)[0]).toContain('color-mix');
  });

  it('draws default colours when the chunk fails', async () => {
    const chunk = holdChunk();
    const element = await mount({ palette: 'sequential' });
    chunk.settle(false);
    await tick();
    expect(styles(element)).toHaveLength(2);
    expect(styles(element)[0]).not.toContain('color-mix');
  });
});
