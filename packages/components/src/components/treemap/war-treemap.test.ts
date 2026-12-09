import { afterEach, describe, expect, it } from 'vitest';
import { treemapLayout } from './treemap-layout.js';
import { WarTreemap } from './war-treemap.js';

const data = [
  {
    label: 'A',
    children: [
      { label: 'a1', value: 6 },
      { label: 'a2', value: 2 },
    ],
  },
  { label: 'B', value: 2 },
];

async function mount(props: Partial<WarTreemap> = {}) {
  const element = new WarTreemap();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('war-treemap', () => {
  it('gives every layout areas that follow the values', () => {
    const box = { x: 0, y: 0, width: 100, height: 100 };
    for (const tile of ['squarify', 'slice', 'dice', 'binary'] as const) {
      const areas = treemapLayout([6, 3, 1], box, tile, 1).map((r) =>
        Math.round(r.width * r.height),
      );
      expect(areas).toEqual([6000, 3000, 1000]);
    }
  });
  it('sums branches, zooms and reports shares', async () => {
    const element = await mount();
    expect(element.getNode('A')!.value).toBe(8);
    expect(element.getTableData().rows[0]!.values).toEqual([8, 80, 80]);
    element.zoomTo('A');
    await element.updateComplete;
    expect(element.getItems().map((i) => i.key)).toEqual(['A', 'A/a1', 'A/a2']);
    element.drillUp();
    expect(element.rootKey).toBe('');
  });
  it('reads flat rows and warns about bad ones', async () => {
    const element = await mount({
      data: [
        { id: 'r' },
        { id: 'x', parent: 'r', value: 3 },
        { id: 'y', parent: 'nope', value: -1 },
      ],
    });
    expect(element.getNode('r')!.value).toBe(3);
    expect(element.getWarnings()).toHaveLength(2);
  });
  it('edits values and filters', async () => {
    const element = await mount();
    element.setValue('B', 12);
    await element.updateComplete;
    expect(element.getNode('B')!.value).toBe(12);
    element.minValue = 5;
    await element.updateComplete;
    expect(element.getNode('A')!.value).toBe(6);
  });
});
