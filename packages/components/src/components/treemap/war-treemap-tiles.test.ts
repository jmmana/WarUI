// The tile options: other tilings, round tiles, images, label alignment and stable order.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getTreemapLayout } from './treemap-layout.js';
import { WarTreemap } from './war-treemap.js';

const data = [
  { label: 'Alpha', value: 6, icon: 'alpha.png' },
  { label: 'Beta', value: 3 },
  { label: 'Gamma', value: 1 },
];
const box = { x: 0, y: 0, width: 100, height: 100 };

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarTreemap> = {}): Promise<WarTreemap> {
  const element = new WarTreemap();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  await vi.dynamicImportSettled();
  await element.updateComplete;
  return element;
}

const all = (el: WarTreemap, selector: string) => [
  ...el.shadowRoot!.querySelectorAll(selector),
];
const anchors = (el: WarTreemap) =>
  all(el, '[part="node-label"]').map((t) => t.getAttribute('text-anchor'));

describe('war-treemap tile options', () => {
  it('alternates strips by depth with slice-dice', () => {
    const odd = getTreemapLayout([1, 1], box, 'slice-dice', 1);
    const even = getTreemapLayout([1, 1], box, 'slice-dice', 2);
    expect(odd[1]).toMatchObject({ x: 50, y: 0 });
    expect(even[1]).toMatchObject({ x: 0, y: 50 });
  });

  it('packs circles inside the box without overlap', () => {
    const circles = getTreemapLayout([4, 1, 1], box, 'pack', 1);
    for (const c of circles) {
      expect(c.width).toBeCloseTo(c.height);
      expect(c.x).toBeGreaterThanOrEqual(-1e-6);
      expect(c.x + c.width).toBeLessThanOrEqual(100 + 1e-6);
    }
    expect(circles[0]!.width).toBeCloseTo(circles[1]!.width * 2);
    const [a, b] = circles;
    const gap = Math.hypot(
      a!.x + a!.width / 2 - b!.x - b!.width / 2,
      a!.y + a!.height / 2 - b!.y - b!.height / 2,
    );
    expect(gap).toBeGreaterThanOrEqual((a!.width + b!.width) / 2 - 1e-6);
  });

  it.each([{ tile: 'pack' as const }, { shape: 'ellipse' as const }])(
    'draws round tiles with centred labels for %o',
    async (props) => {
      const element = await mount(props);
      expect(all(element, 'ellipse.shape')).toHaveLength(3);
      expect(anchors(element).every((a) => a === 'middle')).toBe(true);
    },
  );

  it('aligns labels to the chosen side and draws the image field', async () => {
    const element = await mount({ labelAlign: 'end', imageField: 'icon' });
    expect(anchors(element).every((a) => a === 'end')).toBe(true);
    const images = all(element, 'image').map((i) => i.getAttribute('href'));
    expect(images).toEqual(['alpha.png']);
  });

  it('keeps the first order of the tiles when values change', async () => {
    const element = await mount({ stable: true, tile: 'dice' });
    element.setValue('Gamma', 20);
    await element.updateComplete;
    const layout = element.getLayout();
    expect(layout['Alpha']!.x).toBeLessThan(layout['Beta']!.x);
    expect(layout['Beta']!.x).toBeLessThan(layout['Gamma']!.x);
  });

  it('hides tiles thinner than minTile', async () => {
    const element = await mount({ tile: 'dice', minTile: 100 });
    expect(Object.keys(element.getLayout())).toContain('Alpha');
    expect(Object.keys(element.getLayout())).not.toContain('Gamma');
  });
});
