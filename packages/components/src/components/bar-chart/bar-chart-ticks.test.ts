import { describe, expect, it } from 'vitest';
import { overlaps, planTicks } from './bar-chart-ticks.js';

const pos = [0, 20, 40, 60, 80, 100];
const texts = [
  '$1,000,000',
  '$2,000,000',
  '$3,000,000',
  '$4,000,000',
  '$5,000,000',
  '$6,000,000',
];
const visible = (p: ReturnType<typeof planTicks>) =>
  pos.filter((_, i) => !p.hidden.has(i));

describe('tick label collisions', () => {
  it('leaves non-colliding labels alone and honours none', () => {
    expect(
      planTicks([0, 200], ['1', '2'], { horizontalAxis: true }).hidden.size,
    ).toBe(0);
    expect(
      planTicks(pos, texts, { strategy: 'none', horizontalAxis: true }).hidden
        .size,
    ).toBe(0);
  });
  it('thin shows labels that do not intersect', () => {
    const plan = planTicks(pos, texts, {
      strategy: 'thin',
      horizontalAxis: true,
    });
    expect(plan.hidden.size).toBeGreaterThan(0);
    const shown = visible(plan);
    expect(
      overlaps(
        shown,
        shown.map(() => 70),
      ),
    ).toBe(false);
  });
  it('keeps the end labels when asked', () => {
    const plan = planTicks(pos, texts, {
      strategy: 'thin',
      keepEnds: true,
      horizontalAxis: true,
    });
    expect(plan.hidden.has(0)).toBe(false);
    expect(plan.hidden.has(5)).toBe(false);
    const shown = visible(plan);
    expect(
      overlaps(
        shown,
        shown.map(() => 70),
      ),
    ).toBe(false);
  });
  it('rotate and truncate change the labels instead of hiding them when that fits', () => {
    const wide = [0, 20, 40, 60];
    const rot = planTicks(wide, ['aaa', 'bbb', 'ccc', 'ddd'], {
      strategy: 'rotate',
      horizontalAxis: true,
    });
    expect(rot.rotation).toBe(-45);
    expect(rot.hidden.size).toBe(0);
    const cut = planTicks(pos, texts, {
      strategy: 'truncate',
      horizontalAxis: true,
    });
    expect(cut.texts[0]!.endsWith('…')).toBe(true);
  });
});

describe('value axis labelOverlap in the chart', () => {
  it('thins long horizontal labels and keeps the end labels', async () => {
    const { mount, texts } = await import('./bar-chart-test-kit.js');
    const data = [
      { month: 'a', sales: 5_000_000 },
      { month: 'b', sales: 9_000_000 },
    ];
    const base = {
      data,
      orientation: 'horizontal',
      width: 260,
      tickCount: 9,
      currency: 'USD',
      locale: 'en-US',
    };
    const all = await mount(base);
    const thin = await mount({
      ...base,
      valueAxis: { labelOverlap: 'thin', keepEndLabels: true },
    });
    expect(texts(thin, '.value-tick').length).toBeLessThan(
      texts(all, '.value-tick').length,
    );
    expect(texts(thin, '.value-tick').at(-1)).toBe(
      texts(all, '.value-tick').at(-1),
    );
    document.body.replaceChildren();
  });
});
