import type { Example } from '../../lib/examples.js';
import {
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F12',
  title: 'Fixed height',
  description:
    'The chart keeps the height you give, whatever the number of tasks.',
  expectedBehavior: 'The rows scroll inside when they do not fit.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'height',
      label: 'Height (200 to 900)',
      type: 'number',
      default: 400,
    },
    { name: 'count', label: 'Tasks', type: 'number', default: 50 },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    await renderGanttChart(target, {
      ...createLargePlan(Number(values['count'])),
      layout: { heightMode: 'fixed', height: Number(values['height']) },
    });
  },
};

export default example;
