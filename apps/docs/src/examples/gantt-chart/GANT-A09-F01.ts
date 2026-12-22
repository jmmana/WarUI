import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A09-F01',
  title: 'Critical path',
  description:
    'The tasks that set the end date are marked with a second colour and a dark outline, and a slack column shows the margin of the others.',
  expectedBehavior: 'Editing a task works the path out again.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'criticalPath',
      label: 'Critical path',
      type: 'boolean',
      default: true,
    },
  ],
  sources: ganttChartSources(' critical-path'),
  async render(target, values) {
    await renderGanttChart(target, {
      criticalPath: values['criticalPath'] === true,
      columns: [
        { field: 'name', width: 200 },
        { field: 'slack', width: 90 },
      ],
    });
  },
};

export default example;
