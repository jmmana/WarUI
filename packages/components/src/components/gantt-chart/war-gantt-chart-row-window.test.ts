import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createChart,
  getOne,
  syncChart,
} from './war-gantt-chart-accept-helpers.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('GANT-A01-F21 row virtualization', () => {
  const many = Array.from({ length: 500 }, (_, i) => ({
    id: `t${i}`,
    name: `Task ${i}`,
    start: '2027-03-01',
    duration: 1,
  }));

  it('keeps the same bounded rows in both panes, with its buffer', async () => {
    const onRange = vi.fn();
    const chart = await createChart({
      tasks: many,
      dependencies: [],
      layout: { rowBuffer: 3 },
      onVirtualRangeChange: onRange,
    });
    const ids = (pane: string) =>
      [...chart.shadowRoot!.querySelectorAll(`${pane} .body .row`)].map(
        (row) => (row as HTMLElement).dataset['id'],
      );
    expect(ids('.grid-pane')).toEqual(ids('.timeline-pane'));
    const inView = Math.ceil((chart.viewport.height - 48) / chart.rowHeight);
    expect(ids('.grid-pane').length).toBeLessThanOrEqual(inView + 6);
    expect(onRange).toHaveBeenLastCalledWith({
      startIndex: 0,
      endIndex: ids('.grid-pane').length - 1,
    });
    chart.activeId = 't0';
    chart.bodyScrollTop = 9000;
    getOne(chart, '.timeline-pane').dispatchEvent(new Event('scroll'));
    await vi.waitFor(() => expect(ids('.grid-pane')).toContain('t260'));
    // The row with the focus stays, out of view as it is.
    expect(ids('.grid-pane')).toContain('t0');
    expect(ids('.timeline-pane')).toEqual(ids('.grid-pane'));
    chart.layout = { virtualizeRows: false };
    await syncChart(chart);
    expect(ids('.grid-pane')).toHaveLength(500);
  });
});
