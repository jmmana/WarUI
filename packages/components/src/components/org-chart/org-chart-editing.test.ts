import { afterEach, describe, expect, it } from 'vitest';
import { mountOrgChart } from './__fixtures__/org-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('org-chart editing', () => {
  it('adds, edits and removes nodes with undo and redo', async () => {
    const chart = await mountOrgChart();
    const key = chart.add({ name: 'Eve', title: 'QA' }, 'cto');
    await chart.updateComplete;
    expect(chart.getRecords().some((r) => r.name === 'Eve')).toBe(true);
    chart.edit(key, { title: 'Lead QA' });
    await chart.updateComplete;
    expect(chart.getRecords().find((r) => r.name === 'Eve')?.title).toBe(
      'Lead QA',
    );
    expect(chart.canUndo).toBe(true);
    chart.undo();
    await chart.updateComplete;
    expect(chart.canRedo).toBe(true);
    chart.redo();
    await chart.updateComplete;
    chart.removeNode('dev');
    await chart.updateComplete;
    expect(chart.getRecords().some((r) => r.id === 'dev')).toBe(false);
    chart.removeNode('cto', true);
    await chart.updateComplete;
    expect(chart.getRecords().some((r) => r.id === 'ops')).toBe(false);
  });

  it('moves a node and refuses a move into its own branch', async () => {
    const chart = await mountOrgChart();
    expect(chart.move('dev', 'cfo')).toBe(true);
    expect(chart.move('ceo', 'dev')).toBe(false);
  });

  it('commits or discards a scenario', async () => {
    const chart = await mountOrgChart();
    chart.startScenario();
    expect(chart.inScenario).toBe(true);
    chart.removeNode('cfo');
    await chart.updateComplete;
    chart.discard();
    await chart.updateComplete;
    expect(chart.inScenario).toBe(false);
    expect(chart.getRecords().some((r) => r.id === 'cfo')).toBe(true);
    chart.startScenario();
    chart.removeNode('cfo');
    await chart.updateComplete;
    chart.commit();
    await chart.updateComplete;
    expect(chart.getRecords().some((r) => r.id === 'cfo')).toBe(false);
  });

  it('round-trips data through export and import', async () => {
    const chart = await mountOrgChart();
    const text = chart.exportData();
    expect(chart.importData(text)).toBe(true);
    expect(chart.importData('{"a":1}')).toBe(false);
    expect(chart.importData('not json')).toBe(false);
  });
});
