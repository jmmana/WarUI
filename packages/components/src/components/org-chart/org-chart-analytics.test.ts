import { afterEach, describe, expect, it } from 'vitest';
import { mountOrgChart } from './__fixtures__/org-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('org-chart analytics', () => {
  it('reports stats, layers and summary', async () => {
    const chart = await mountOrgChart();
    expect(chart.getStats()).toBeTruthy();
    const layers = chart.getLayers();
    expect(layers[0]?.count).toBe(1);
    expect(layers.length).toBeGreaterThan(1);
    expect(Object.keys(chart.getSummary()).length).toBeGreaterThan(0);
    expect(Array.isArray(chart.getSpanIssues())).toBe(true);
    expect(Array.isArray(chart.getSuccessionGaps())).toBe(true);
    expect(chart.getUsage()).toBeTruthy();
    expect(chart.getDiff()).toBeTruthy();
  });

  it('traces a path and lists relations', async () => {
    const chart = await mountOrgChart();
    const path = chart.tracePath('dev', 'ceo');
    expect(path[0]).toBe('dev');
    expect(path.at(-1)).toBe('ceo');
    expect(chart.relations('cto')).toBeTruthy();
  });

  it('exports tokens as an object or a CSS block', async () => {
    const chart = await mountOrgChart();
    expect(typeof chart.exportChartTokens()).toBe('object');
    expect(typeof chart.exportChartTokens('css')).toBe('string');
  });

  it('searches, highlights and tours nodes', async () => {
    const chart = await mountOrgChart();
    expect(chart.search('grace')).toContain('cto');
    chart.highlightPath('dev');
    chart.startTour([{ key: 'ceo' }, { key: 'cto' }] as never);
    expect(chart.tourPosition?.total).toBe(2);
    chart.stepTour();
    expect(chart.tourPosition?.index).toBe(1);
    chart.stepTour(-1);
    chart.endTour();
    expect(chart.tourPosition).toBeUndefined();
    chart.zoomIn();
    chart.zoomOut();
    chart.fit();
  });
});
