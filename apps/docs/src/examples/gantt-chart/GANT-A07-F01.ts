import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A07-F01',
  title: 'Automatic scheduling',
  description:
    'Moving or stretching a task pushes the tasks that depend on it, on the working calendar.',
  expectedBehavior:
    'Successors move later, never earlier, and keep their working days; war-task-change lists them.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'autoSchedule',
      label: 'Automatic scheduling',
      type: 'boolean',
      default: true,
    },
  ],
  sources: ganttChartSources(' auto-schedule'),
  async render(target, values) {
    await renderGanttChart(target, {
      autoSchedule: values['autoSchedule'] === true,
    });
  },
};

export default example;
