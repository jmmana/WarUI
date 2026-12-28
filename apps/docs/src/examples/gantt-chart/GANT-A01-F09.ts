import type { Example } from '../../lib/examples.js';
import {
  GANTT_TASKS,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F09',
  title: 'Row heights',
  description:
    'Each task is as tall in the table as on the timeline, whatever makes it grow.',
  expectedBehavior:
    'Wrapped names and taller rows grow both panes together; the bars stay in the middle of their rows.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'height', label: 'rowHeight', type: 'number', default: 36 },
    { name: 'wrap', label: 'Wrap the names', type: 'checkbox', default: false },
    {
      name: 'resolver',
      label: 'Taller phases',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: ganttChartSources('', ['columns', 'layout']),
  async render(target, values) {
    const phases = new Set(GANTT_TASKS.map((task) => task.parentId));
    await renderGanttChart(target, {
      rowHeight: Number(values['height']),
      tasks: GANTT_TASKS.map((task) => ({
        ...task,
        name: `${task.name}, with everything that goes with it`,
      })),
      columns: [
        { field: 'name', width: 180, wrapText: Boolean(values['wrap']) },
        { field: 'start', width: 110 },
      ],
      layout: {
        rowHeightResolver: values['resolver']
          ? (task) => (phases.has(task.id) ? 56 : undefined)
          : undefined,
      },
    });
  },
};

export default example;
