import { afterEach, describe, expect, it } from 'vitest';
import { mountSankey } from './__fixtures__/sankey-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('sankey analysis', () => {
  it('reports metrics, bottleneck and contributors', async () => {
    const el = await mountSankey();
    expect(el.getMetrics().length).toBe(4);
    expect(() => el.getBottleneck()).not.toThrow();
    expect(el.getTopContributors('D', 1)).toHaveLength(1);
    expect(el.getTopContributors().length).toBeGreaterThan(0);
    expect(Array.isArray(el.getAnomalies())).toBe(true);
    expect(Array.isArray(el.getAnomalies(0.1))).toBe(true);
  });

  it('counts paths, group totals, summary and crossings', async () => {
    const el = await mountSankey();
    expect(el.countPaths('A', 'D')).toBe(3);
    expect(el.getGroupTotals().Mid).toBeGreaterThan(0);
    expect(el.getSummary().length).toBeGreaterThan(0);
    expect(el.getCrossings()).toBeGreaterThanOrEqual(0);
    expect(el.getLayout().nodes).toHaveLength(4);
    expect(el.getUsage()).toBeTruthy();
  });
});
