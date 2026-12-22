import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A02-F06',
  title: 'Time scales and zoom',
  description:
    'Day, week, month and quarter headers, zoom buttons, fit to project and a button that scrolls to today.',
  expectedBehavior:
    'The middle of the timeline stays in place when the scale changes.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'scale',
      label: 'Scale',
      type: 'select',
      default: 'week',
      options: ['day', 'week', 'month', 'quarter'],
    },
  ],
  sources: ganttChartSources(' scale="week"'),
  async render(target, values) {
    await renderGanttChart(target, {
      scale: String(values['scale']) as 'week',
    });
  },
};

export default example;
