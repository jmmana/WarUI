import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttChart } from './war-gantt-chart.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const TASKS = [
  { id: 'a', name: 'A', start: '2027-03-01', duration: 5 },
  { id: 'b', name: 'B', start: '2027-03-08', duration: 5 },
  { id: 'c', name: 'C', start: '2027-03-15', duration: 5 },
];

async function createPlain(props: Partial<WarGanttChart>) {
  const chart = document.createElement('war-gantt-chart');
  Object.assign(chart, { tasks: TASKS, ...props });
  const ready = new Promise((done) =>
    chart.addEventListener('war-ready', done),
  );
  document.body.append(chart);
  await ready;
  await chart.updateComplete;
  return chart;
}

const getStyles = (chart: WarGanttChart, pane: string) =>
  [
    ...chart.shadowRoot!.querySelectorAll<HTMLElement>(`.${pane}-pane .row`),
  ].map(
    ({ style }) =>
      `${style.insetBlockStart} ${style.getPropertyValue('--row')}`,
  );

const getBodies = (chart: WarGanttChart) =>
  [...chart.shadowRoot!.querySelectorAll<HTMLElement>('.body')].map(
    (body) => body.style.height,
  );

describe('GANT-A01-F09 row height', () => {
  it('gives both panes the heights of the resolver', async () => {
    const onRowLayout = vi.fn();
    const chart = await createPlain({
      layout: {
        rowHeightResolver: (task) => (task.name === 'B' ? 60 : undefined),
      },
      onRowLayout,
    });
    const expected = ['0px 36px', '36px 60px', '96px 36px'];
    await vi.waitFor(() => expect(getStyles(chart, 'grid')).toEqual(expected));
    expect(getStyles(chart, 'timeline')).toEqual(expected);
    expect(getBodies(chart)).toEqual(['132px', '132px']);
    expect(onRowLayout).toHaveBeenLastCalledWith({
      rows: [
        { id: 'a', top: 0, height: 36 },
        { id: 'b', top: 36, height: 60 },
        { id: 'c', top: 96, height: 36 },
      ],
    });
    chart.layout = {};
    chart.onRowLayout = undefined;
    await vi.waitFor(() =>
      expect(getBodies(chart)).toEqual(['108px', '108px']),
    );
    expect(getStyles(chart, 'grid')).toEqual(['0px ', '36px ', '72px ']);
  });

  it('grows the rows whose wrapped text needs it', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        const id = this.closest<HTMLElement>('.row')?.dataset['id'];
        return this.matches('.wrap .text') && id === 'c' ? 72 : 0;
      },
    );
    const chart = await createPlain({
      columns: [{ field: 'name', wrapText: true }, { field: 'start' }],
    });
    await vi.waitFor(() =>
      expect(getBodies(chart)).toEqual(['152px', '152px']),
    );
    expect(getStyles(chart, 'timeline')[2]).toBe('72px 80px');
  });

  it('takes the wrap back and keeps the default for no height', async () => {
    const chart = await createPlain({ layout: { wrapText: true } });
    const wrapped = () => chart.shadowRoot!.querySelectorAll('.cell.wrap');
    await vi.waitFor(() => expect(wrapped().length).toBeGreaterThan(0));
    chart.layout = {};
    await vi.waitFor(() => expect(wrapped()).toHaveLength(0));
    chart.rowHeight = 0;
    await chart.updateComplete;
    expect(chart.rowHeight).toBe(36);
    expect(getBodies(chart)).toEqual(['108px', '108px']);
  });
});
