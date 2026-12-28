import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F10',
  title: 'Vertical scrolling',
  description:
    'Both panes share one vertical scroll position and show one scrollbar.',
  expectedBehavior:
    'A scroll in either pane moves both. The line under the chart shows the position once a frame.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'bar',
      label: 'Vertical scrollbar',
      type: 'select',
      default: 'timeline',
      options: ['timeline', 'grid'].map((value) => ({ value, label: value })),
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      ...createLargePlan(200),
      layout: { verticalScrollbarPosition: values['bar'] as 'grid' },
    });
    const status = addStatus(chart, 'bodyScrollTop: 0');
    chart.onVerticalScroll = ({ scrollTop }) => {
      status.textContent = `bodyScrollTop: ${Math.round(scrollTop)}`;
    };
  },
};

export default example;
