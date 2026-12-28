import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F20',
  title: 'Programmatic scrolling',
  description: 'Scroll to a row, a date or a task from your code.',
  expectedBehavior:
    'The buttons put the row or date where the alignment says. The result is written under the chart.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'row', label: 'Row index', type: 'number', default: 250 },
    { name: 'date', label: 'Date', type: 'text', default: '2027-05-01' },
    {
      name: 'align',
      label: 'Align',
      type: 'select',
      default: 'start',
      options: ['start', 'center', 'end', 'nearest'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'smooth', label: 'Smooth', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, createLargePlan(500));
    const log = addStatus(chart);
    const options = {
      align: values['align'] as 'start',
      behavior: values['smooth'] ? ('smooth' as const) : ('auto' as const),
    };
    const report = async (run: Promise<{ clamped: boolean; top: number }>) => {
      const { clamped, top } = await run;
      log.textContent = `Scrolled to ${top}px${clamped ? ', clamped' : ''}`;
    };
    let state = chart.getScrollState();
    addButton(chart, 'Restore scroll', () => void chart.setScrollState(state));
    addButton(chart, 'Save scroll', () => (state = chart.getScrollState()));
    addButton(chart, 'Go to date', () => {
      void report(chart.scrollToDate(String(values['date']), options));
    });
    addButton(chart, 'Go to row', () => {
      void report(chart.scrollToRow(Number(values['row']), options));
    });
  },
};

export default example;
