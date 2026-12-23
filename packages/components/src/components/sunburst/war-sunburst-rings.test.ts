// The ring options: icicle, weights, area scale, rounded arcs and label styles.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarSunburst } from './war-sunburst.js';

const data = [
  { label: 'Alpha', children: [{ label: 'Alpine', value: 3 }] },
  { label: 'Beta', value: 1 },
];

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarSunburst> = {}): Promise<WarSunburst> {
  const element = new WarSunburst();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  await vi.dynamicImportSettled();
  await element.updateComplete;
  return element;
}

const all = (el: WarSunburst, selector: string) => [
  ...el.shadowRoot!.querySelectorAll(selector),
];
const paths = (el: WarSunburst) =>
  all(el, 'path.shape').map((p) => p.getAttribute('d')!);
/** Outer radius of each arc, from its first arc command. */
const radii = (el: WarSunburst) =>
  paths(el).map((d) => Number(/A([\d.]+)/.exec(d)![1]));

describe('war-sunburst ring options', () => {
  it('draws an icicle as bars that share the width by value', async () => {
    const element = await mount({ variant: 'icicle' });
    const bars = all(element, 'rect.shape').map((r) =>
      Number(r.getAttribute('width')),
    );
    expect(bars).toHaveLength(3);
    expect(bars[0]).toBeCloseTo(bars[2]! * 3);
    expect(paths(element)).toHaveLength(0);
    expect(all(element, '[part="center-text"]')).toHaveLength(0);
  });

  it('mirrors the icicle in right to left', async () => {
    const left = await mount({ variant: 'icicle' });
    const first = Number(
      all(left, 'rect.shape')[0]!.getAttribute('x') as string,
    );
    document.body.replaceChildren();
    const element = await mount({ variant: 'icicle' });
    element.style.direction = 'rtl';
    element.requestUpdate();
    await element.updateComplete;
    const mirrored = Number(all(element, 'rect.shape')[0]!.getAttribute('x'));
    expect(first).toBe(0);
    expect(mirrored).toBeGreaterThan(0);
  });

  it('gives levels the thickness of their weights', async () => {
    const even = radii(await mount({ padAngle: 0.001 }));
    document.body.replaceChildren();
    const weighted = radii(await mount({ ringWeights: [3, 1] }));
    expect(weighted[0]).toBeGreaterThan(even[0]!);
    expect(weighted[1]).toBe(even[1]);
  });

  it('thins the outer ring on an area scale', async () => {
    const linear = radii(await mount({ padAngle: 0.001 }));
    document.body.replaceChildren();
    const area = radii(await mount({ radialScale: 'area' }));
    expect(area[0]).toBeGreaterThan(linear[0]!);
  });

  it('rounds corners and keeps the angles', async () => {
    const element = await mount({ cornerRadius: 4, padAngle: 2 });
    expect(paths(element).every((d) => d.includes('Q'))).toBe(true);
    expect(element.getAngles()['Beta']).toBe(90);
  });

  it('puts leaf labels outside the rings on their side', async () => {
    const element = await mount({ labelPlacement: 'outside' });
    const anchors = all(element, 'text[part="node-label"]').map((t) =>
      t.getAttribute('text-anchor'),
    );
    expect(anchors).toContain('start');
    expect(anchors).toContain('end');
  });

  it('writes labels without a turn or along the arc', async () => {
    const plain = await mount({ labelRotation: 'none' });
    const turns = (el: WarSunburst) =>
      all(el, 'text[part="node-label"]').map(
        (t) => t.getAttribute('transform') ?? '',
      );
    expect(turns(plain).length).toBeGreaterThan(0);
    expect(turns(plain).every((t) => !t)).toBe(true);
    document.body.replaceChildren();
    const along = await mount({ labelRotation: 'tangential' });
    expect(turns(along).some((t) => t.startsWith('rotate('))).toBe(true);
  });
});
