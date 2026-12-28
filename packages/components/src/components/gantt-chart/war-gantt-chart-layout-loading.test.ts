/** With normal loading, not `full.js`: what needs the on-demand code. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttChart } from './war-gantt-chart.js';

afterEach(() => {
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

const getOne = (chart: WarGanttChart, selector: string) =>
  chart.shadowRoot!.querySelector<HTMLElement>(selector);

describe('GANT-A01 panes, loaded as usual', () => {
  it('F02 tells that the panes changed sides', async () => {
    const onLayoutChange = vi.fn();
    const chart = await createPlain({ onLayoutChange });
    chart.layout = { gridPosition: 'end' };
    await vi.waitFor(() =>
      expect(onLayoutChange).toHaveBeenCalledWith({ reason: 'gridPosition' }),
    );
  });

  it('F06 collapses by method and draws the buttons', async () => {
    const onPaneCollapse = vi.fn();
    const chart = await createPlain({
      layout: { collapsible: true },
      onPaneCollapse,
    });
    await vi.waitFor(() =>
      expect(getOne(chart, '.toggle-grid')).not.toBeNull(),
    );
    chart.collapsePane('grid');
    await vi.waitFor(() =>
      expect(onPaneCollapse).toHaveBeenCalledWith({ pane: 'grid' }),
    );
  });

  it('F17 to F19 and F22 work without full.js', async () => {
    const onTimelineRangeRender = vi.fn();
    const chart = await createPlain({
      splitterPosition: 500,
      splitterUnit: 'px',
      layout: { frozenColumnCount: 1, scrollbarGutter: 'stable' },
      onTimelineRangeRender,
    });
    await vi.waitFor(() => {
      expect(chart.hasAttribute('data-frozen')).toBe(true);
      expect(chart.hasAttribute('data-gutter')).toBe(true);
      expect(onTimelineRangeRender).toHaveBeenCalled();
    });
  });
});
