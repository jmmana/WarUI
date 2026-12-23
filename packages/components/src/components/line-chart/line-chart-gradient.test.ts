/** Gradient angles: the 2.0.0 meaning without `units`, the new one with it. */
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';

async function getVector(gradient: unknown): Promise<number[]> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    data: [
      { category: 'a', value: 1 },
      { category: 'b', value: 3 },
    ],
    width: 400,
    label: 'Test',
    animation: false,
    series: [{ yField: 'value', area: { gradient } }],
  });
  document.body.append(chart);
  await chart.updateComplete;
  const node = chart.shadowRoot!.querySelector(
    'svg[part="svg"] linearGradient',
  )!;
  return ['x1', 'y1', 'x2', 'y2'].map(
    (name) => Math.round(Number(node.getAttribute(name)) * 1000) / 1000,
  );
}
/** The 2.0.0 formula, as published. */
function getPublished(angle = 90): number[] {
  const rad = ((angle - 90) * Math.PI) / 180;
  const x2 = 0.5 + Math.sin(rad) / 2;
  const y2 = 0.5 + Math.cos(rad) / 2;
  return [1 - x2, 1 - y2, x2, y2].map((v) => Math.round(v * 1000) / 1000);
}
afterEach(() => (document.body.innerHTML = ''));

describe('gradient angle', () => {
  it('LINE-A04-F06 without units draws as 2.0.0 did', async () => {
    const stops = [
      { offset: 0, color: 'var(--war-color-primary)' },
      { offset: 1, color: 'var(--war-color-danger)' },
    ];
    expect(await getVector({ angle: 45, stops })).toEqual(getPublished(45));
    expect(await getVector(true)).toEqual([0.5, 0, 0.5, 1]);
    expect(await getVector({ angle: 0 })).toEqual(getPublished(0));
  });

  it('LINE-A04-F06 with units, 0 is bottom to top and clockwise', async () => {
    expect(await getVector({ units: 'series' })).toEqual([0.5, 0, 0.5, 1]);
    expect(await getVector({ units: 'series', angle: 0 })).toEqual([
      0.5, 1, 0.5, 0,
    ]);
    expect(await getVector({ units: 'series', angle: 90 })).toEqual([
      0, 0.5, 1, 0.5,
    ]);
  });
});
