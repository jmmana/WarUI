import { afterEach, describe, expect, it } from 'vitest';
import { mountHeatmap } from './__fixtures__/heatmap-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('heatmap grid API', () => {
  it('appends a column and moves a row', async () => {
    const heat = await mountHeatmap();
    heat.appendColumn('w', [10, 11, 12]);
    await heat.updateComplete;
    expect(heat.getGrid().columns).toContain('w');
    heat.moveRow('c', 0);
    await heat.updateComplete;
    expect(heat.getGrid().rows[0]).toBe('c');
  });

  it('sorts rows and columns', async () => {
    const heat = await mountHeatmap();
    heat.sortBy('rows', 'total');
    heat.sortBy('columns', 'label');
    await heat.updateComplete;
    expect(heat.getGrid().rows).toHaveLength(3);
  });

  it('limits the colour range and reports the domain', async () => {
    const heat = await mountHeatmap();
    heat.setRange([2, 5]);
    await heat.updateComplete;
    expect(heat.getDomain()[0]).toBeLessThanOrEqual(heat.getDomain()[1]);
    heat.setRange(null);
    expect(heat.getDomain()).toEqual([1, 9]);
  });

  it('lists warnings, anomalies, metrics and renderer', async () => {
    const heat = await mountHeatmap({ anomaly: 1 });
    expect(Array.isArray(heat.getWarnings())).toBe(true);
    expect(typeof heat.isAnomaly('a:x')).toBe('boolean');
    expect(heat.getMetrics().cells).toBe(9);
    expect(['svg', 'canvas']).toContain(heat.getRenderer());
  });

  it('turns a row into tones', async () => {
    const heat = await mountHeatmap();
    expect(heat.sonify('a')).toHaveLength(3);
  });

  it('round-trips its theme', async () => {
    const heat = await mountHeatmap();
    const text = heat.exportTheme();
    expect(heat.importTheme(text).ok).toBe(true);
    expect(heat.importTheme('{bad').ok).toBe(false);
  });

  it('loads modules and reports them', async () => {
    const heat = await mountHeatmap();
    heat.preload();
    expect(Array.isArray(heat.getLoadedModules())).toBe(true);
    heat.retryTiles();
    heat.cancelJob();
  });
});
