import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, mount } from './bar-chart-test-kit.js';
import { encodeBars, classPatterns, color } from './bar-chart-conditional.js';
import { barMotion, degradeTier, easing } from './bar-chart-animation.js';

const bars = [10, 50, 90, -20].map((value, i) => ({
  id: `${i}`,
  category: i,
  value,
  datum: { goal: i ? 50 : 0 },
}));
const colors = (options: Parameters<typeof encodeBars>[1]) =>
  [...encodeBars(bars, options).values()].map((s) => s.color);

afterEach(() => (document.body.innerHTML = ''));

describe('encoding', () => {
  it('applies thresholds, bands and negatives in order', () => {
    expect(colors({ threshold: { value: 50 } })[1]).toBe(
      color('token:success'),
    );
    expect(colors({ threshold: { value: 50, inclusive: false } })[1]).toBe(
      color('token:danger'),
    );
    expect(
      colors({
        bands: [{ from: 50, to: 60, color: 'a' }],
        negative: { color: 'b' },
      }),
    ).toEqual([undefined, 'a', undefined, 'b']);
  });
  it('mixes scales, with clamping', () => {
    const result = colors({ scale: { colors: ['a', 'b'] } });
    expect(result[2]).toContain('b 100%');
    expect(result[3]).toContain('b 0%');
    expect(colors({ scale: { domain: [0, 20], clamp: false } })[2]).toBe(
      color('token:danger'),
    );
    expect(
      colors({ scale: { type: 'diverging', colors: ['r', 'w', 'g'] } })[3],
    ).toContain('r 100%');
  });
  it('ranks, compares with a target and runs the callback last', () => {
    const ranked = encodeBars(bars, {
      top: { count: 1 },
      bottom: { count: 1 },
    });
    expect(ranked.get('2')!.outline).toBe(true);
    expect(ranked.get('3')!.outline).toBe(true);
    expect(ranked.get('0')!.opacity).toBe(0.35);
    const target = encodeBars(bars, { target: { key: 'goal' } });
    expect(target.get('0')!.label).toBe('no target');
    expect(target.get('2')!.label).toBe('180% of target');
    expect(
      colors({ threshold: { value: 0 }, style: () => ({ color: 'p' }) })[0],
    ).toBe('p');
  });
  it('gives each class a pattern and draws it in the chart', async () => {
    const styles = encodeBars(bars, { threshold: { value: 50 } });
    classPatterns(styles);
    expect(styles.get('0')!.pattern).not.toBe(styles.get('1')!.pattern);
    const chart = await mount({
      encoding: {
        threshold: { value: 50 },
        patterns: true,
        legend: true,
        lines: true,
      },
    });
    expect(all(chart, 'pattern')).toHaveLength(2);
    expect(all(chart, '.threshold-line')).toHaveLength(1);
    expect(all(chart, '.class-key li')).toHaveLength(2);
    expect(all(chart, '.bar')[0]!.getAttribute('aria-label')).toContain('< 50');
  });
});

describe('animation', () => {
  it('builds the motion variables', () => {
    const base = { horizontal: false, tier: 0, rank: 2 };
    expect(barMotion({ ...base, options: undefined })).toContain(
      'war-grow-y 400ms',
    );
    expect(barMotion({ ...base, options: false })).toContain(
      '--war-bar-motion:none',
    );
    expect(barMotion({ ...base, options: { stagger: 50 } })).toContain(
      ' 100ms backwards',
    );
    expect(degradeTier(10)).toBe(0);
    expect(degradeTier(2000)).toBe(2);
  });
  it('warns about unknown easings', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(easing('nope')).toBe(easing('easeOut'));
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
  it('keeps the element of a category across a reorder and reports tiers', async () => {
    const chart = await mount();
    const first = all(chart, '.bar')[0];
    chart.data = [...(chart.data as unknown[])].reverse();
    await chart.updateComplete;
    expect(all(chart, '.bar')[2]).toBe(first);
    const seen = vi.fn<(detail: unknown) => void>();
    chart.addEventListener('war-animation-degrade', seen);
    chart.animation = { threshold: 1 };
    await chart.updateComplete;
    expect(seen).toHaveBeenCalled();
  });
});
