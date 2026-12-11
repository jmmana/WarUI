import { afterEach, describe, expect, it } from 'vitest';
import { planAxis } from './bar-chart-axis.js';
import { all, mount, texts } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());
const names = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
];

describe('category label strategies via labels', () => {
  it('strategies are tried in order and maxRotation sets the angle', () => {
    const plan = planAxis(
      names,
      { labels: { strategies: ['rotate'], maxRotation: 60 } },
      30,
      false,
    );
    expect(plan.rotation).toBe(-60);
    expect(
      planAxis(names, { labels: { overflow: 'hide' } }, 30, false).hidden.size,
    ).toBeGreaterThan(0);
    expect(
      planAxis(names, { labels: { overflow: 'wrap', minGap: 2 } }, 80, false)
        .lines[0]!.length,
    ).toBeGreaterThanOrEqual(1);
  });
  it('stickyEdges keeps the first and last label while others hide', () => {
    const plain = planAxis(names, { labels: { overflow: 'hide' } }, 30, false);
    const sticky = planAxis(
      names,
      { labels: { overflow: 'hide', stickyEdges: true } },
      30,
      false,
    );
    expect(plain.hidden.has(names.length - 1)).toBe(true);
    expect(sticky.hidden.has(names.length - 1)).toBe(false);
    expect(sticky.hidden.has(0)).toBe(false);
  });
  it('truncate cuts at maxWidth, false shows everything; tooltip shows the full text', async () => {
    const cut = planAxis(names, { labels: { maxWidth: 30 } }, 200, false);
    expect(cut.lines[1]![0]!.endsWith('…')).toBe(true);
    const whole = planAxis(
      names,
      { labels: { maxWidth: 30, truncate: false } },
      200,
      false,
    );
    expect(whole.lines[1]![0]).toBe('February');
    const chart = await mount({
      data: names.map((month, i) => ({ month, sales: i + 1 })),
      categoryAxis: { labels: { maxWidth: 30 } },
      width: 900,
    });
    expect(all(chart, '.category-tick title').length).toBeGreaterThan(0);
    const quiet = await mount({
      data: names.map((month, i) => ({ month, sales: i + 1 })),
      categoryAxis: { labels: { maxWidth: 30, tooltip: false } },
      width: 900,
    });
    expect(all(quiet, '.category-tick title')).toHaveLength(0);
    expect(texts(chart, '.category-tick').length).toBe(names.length);
  });
});
