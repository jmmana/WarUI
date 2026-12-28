import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import { getTierUnits } from './gantt-header-layout.js';
import type { WarGanttChart } from './war-gantt-chart.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

async function createPlain(props: Partial<WarGanttChart>) {
  const chart = document.createElement('war-gantt-chart');
  Object.assign(chart, {
    tasks: [{ id: 'a', name: 'A', start: '2027-03-01', duration: 5 }],
    ...props,
  });
  const ready = new Promise((done) =>
    chart.addEventListener('war-ready', done),
  );
  document.body.append(chart);
  await ready;
  await chart.updateComplete;
  return chart;
}

const getAll = (chart: WarGanttChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];

describe('GANT-A01-F08 header height', () => {
  it('picks the units of one to four rows', () => {
    expect(getTierUnits('month', 'week', 1)).toEqual(['week']);
    expect(getTierUnits('month', 'week', 2)).toEqual(['month', 'week']);
    expect(getTierUnits('week', 'day', 4)).toEqual([
      'quarter',
      'month',
      'week',
      'day',
    ]);
    expect(getTierUnits('year', 'quarter', 3)).toEqual([
      'year',
      'quarter',
      'month',
    ]);
  });

  it('draws the rows asked for and follows a change', async () => {
    const onHeaderLayout = vi.fn();
    const chart = await createPlain({
      layout: { timelineHeaderTiers: 3 },
      onHeaderLayout,
    });
    await vi.waitFor(() =>
      expect(getAll(chart, '.tiers .tier')).toHaveLength(3),
    );
    expect(chart.style.getPropertyValue('--head')).toContain('3');
    expect(onHeaderLayout).toHaveBeenLastCalledWith(
      expect.objectContaining({ tiers: 3 }),
    );
    chart.layout = { timelineHeaderTiers: 1, headerHeight: 60 };
    await chart.updateComplete;
    expect(getAll(chart, '.tiers .tier')).toHaveLength(1);
    expect(chart.style.getPropertyValue('--head')).toBe('60px');
    chart.layout = {};
    await chart.updateComplete;
    expect(getAll(chart, '.tiers')).toHaveLength(0);
    expect(getAll(chart, '.tier')).toHaveLength(2);
    expect(chart.style.getPropertyValue('--head')).toBe('');
  });

  it('names the groups over the columns', async () => {
    const chart = await createPlain({
      layout: { gridHeaderRows: 2 },
      columns: [
        { field: 'name', width: 200 },
        { field: 'start', group: 'Dates', width: 100 },
        { field: 'end', group: 'Dates', width: 100 },
      ],
    });
    await vi.waitFor(() =>
      expect(getAll(chart, '.groups span')).toHaveLength(2),
    );
    const [, dates] = getAll(chart, '.groups span');
    expect(dates!.textContent).toBe('Dates');
    expect(dates!.style.width).toBe('200px');
    expect(chart.hasAttribute('data-groups')).toBe(true);
  });

  it('counts the rows under the header that is measured', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        return this.matches('.head') ? 96 : 0;
      },
    );
    const chart = await createPlain({ layout: { headerHeight: 96 } });
    await vi.waitFor(() => expect(chart.headHeight).toBe(96));
  });
});
