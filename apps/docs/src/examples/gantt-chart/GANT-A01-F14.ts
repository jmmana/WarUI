import type { Example } from '../../lib/examples.js';
import {
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F14',
  title: 'Height of the rows',
  description: 'The chart grows with its rows, up to a limit you may give.',
  expectedBehavior:
    'Without a limit every row shows; above maxHeight the rows scroll.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'count', label: 'Tasks', type: 'number', default: 10 },
    {
      name: 'capped',
      label: 'Limit the height',
      type: 'checkbox',
      default: false,
    },
    { name: 'max', label: 'maxHeight', type: 'number', default: 420 },
    { name: 'min', label: 'minHeight', type: 'number', default: 160 },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    await renderGanttChart(target, {
      ...createLargePlan(Number(values['count'])),
      layout: {
        heightMode: 'auto',
        minHeight: Number(values['min']),
        ...(values['capped'] ? { maxHeight: Number(values['max']) } : {}),
      },
    });
  },
};

export default example;
