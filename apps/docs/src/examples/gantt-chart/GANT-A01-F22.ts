import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F22',
  title: 'Timeline virtualization',
  description:
    'Five years by the day, with only the days near the view in the page.',
  expectedBehavior:
    'The number of day headers drawn is written under the chart. Long bars are drawn wherever you scroll.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'virtual',
      label: 'Virtualize the timeline',
      type: 'checkbox',
      default: true,
    },
    { name: 'buffer', label: 'Buffer (px)', type: 'number', default: 300 },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      timelineRange: { start: '2027-01-01', end: '2031-12-31' },
      scale: 'day',
      layout: {
        virtualizeTimeline: Boolean(values['virtual']),
        timelineBuffer: Number(values['buffer']),
      },
    });
    const log = addStatus(chart);
    const count = () => {
      const days = chart.shadowRoot!.querySelectorAll('.lower .tick').length;
      log.textContent = `Day headers drawn: ${days}`;
    };
    chart.onTimelineRangeRender = count;
    count();
  },
};

export default example;
