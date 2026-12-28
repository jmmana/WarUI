/** With normal loading, not `full.js`: the pane code comes for every view. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('GANT-A01 one pane, loaded as usual', () => {
  it.each(['timeline', 'table'] as const)(
    'gives scroll positions and reports with view=%s and no layout',
    async (view) => {
      const onVirtualRangeChange = vi.fn();
      const chart = document.createElement('war-gantt-chart');
      Object.assign(chart, {
        tasks: [{ id: 'a', name: 'A', start: '2027-03-01', duration: 5 }],
        view,
        timelineScrollLeft: 50,
        onVirtualRangeChange,
      });
      const ready = new Promise((done) =>
        chart.addEventListener('war-ready', done),
      );
      document.body.append(chart);
      await ready;
      await chart.updateComplete;
      expect(chart.bodyScrollTop).toBe(0);
      expect(onVirtualRangeChange).toHaveBeenCalledWith({
        startIndex: 0,
        endIndex: 0,
      });
      if (view === 'timeline')
        await vi.waitFor(() => expect(chart.timelineScrollLeft).toBe(50));
    },
  );
});
