import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A03-F11',
  title: 'Baseline',
  description: 'The planned dates of a task show as a thin line under its bar.',
  expectedBehavior:
    'Design and Service API show that they moved from the plan.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'showBaseline', label: 'Baseline', type: 'boolean', default: true },
  ],
  sources: ganttChartSources(' show-baseline'),
  async render(target, values) {
    await renderGanttChart(target, {
      showBaseline: values['showBaseline'] === true,
    });
  },
};

export default example;
