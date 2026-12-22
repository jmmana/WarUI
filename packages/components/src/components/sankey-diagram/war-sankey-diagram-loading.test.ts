import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFeatures } from '../../base/features.js';
import { WarSankeyDiagram } from './war-sankey-diagram.js';

const chart = WarSankeyDiagram as unknown as { features: WarFeatures };
const original = chart.features;
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

/** Holds the `options` chunk back until the test lets it arrive or fail. */
function holdChunk() {
  let settle: (isLoaded: boolean) => void = () => undefined;
  const feature = original['options']!;
  const load = vi.fn(
    () =>
      new Promise<object>((resolve, reject) => {
        settle = (isLoaded) =>
          isLoaded ? resolve(feature.load()) : reject(new Error('offline'));
      }),
  );
  chart.features = { ...original, options: { ...feature, load } };
  return { load, settle: (isLoaded: boolean) => settle(isLoaded) };
}

const rows = [['A', 'B', 6], ['A', 'C', 4], ['B', 'D', 6], ['C', 'D', 2]];

async function mount(props: Partial<WarSankeyDiagram> = {}) {
  const element = new WarSankeyDiagram();
  Object.assign(element, { data: rows, noAnimation: true }, props);
  document.body.append(element);
  await tick();
  return element;
}

afterEach(() => {
  chart.features = original;
  document.body.replaceChildren();
});

const paths = (element: WarSankeyDiagram) =>
  [...element.shadowRoot!.querySelectorAll('[data-link]')].map((link) => link.getAttribute('d'));
const height = (element: WarSankeyDiagram) =>
  element.shadowRoot!.querySelector('svg[part="svg"]')!.getAttribute('height');

describe('war-sankey-diagram while its options load', () => {
  it('keeps the area empty at its size, then draws vertical at once', async () => {
    const chunk = holdChunk();
    const element = await mount({ orientation: 'vertical' });
    expect(paths(element)).toEqual([]);
    expect(height(element)).toBe(String(element.height));
    chunk.settle(true);
    await element.updateComplete;
    expect(paths(element)).toHaveLength(4);
  });

  it('keeps the drawn picture until the new option can be drawn', async () => {
    const chunk = holdChunk();
    const element = await mount();
    const before = paths(element);
    element.orientation = 'vertical';
    await tick();
    expect(paths(element)).toEqual(before);
    chunk.settle(true);
    await element.updateComplete;
    expect(paths(element)).not.toEqual(before);
  });

  it('draws the plain picture when the chunk fails', async () => {
    const chunk = holdChunk();
    const element = await mount({ orientation: 'vertical' });
    chunk.settle(false);
    await tick();
    expect(paths(element)).toHaveLength(4);
  });
});
