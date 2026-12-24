import type { WarGanttDependency, WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const day = (at: number) =>
  new Date(Date.UTC(2027, 2, at)).toISOString().slice(0, 10);

/** Twelve tasks: one long chain of four, and shorter ones that have room. */
const TASKS: WarGanttTask[] = Array.from({ length: 12 }, (_, i) => ({
  id: `t${i}`,
  name: `Task ${i + 1}`,
  start: day(1 + (i % 4) * 5),
  duration: i < 4 ? 5 : 2 + (i % 2),
}));

const LINKS: WarGanttDependency[] = TASKS.flatMap((task, i) =>
  i % 4 ? [{ from: `t${i - 1}`, to: task.id }] : [],
);

const example: Example = {
  featureId: 'GANT-A09-F01',
  title: 'Critical path',
  description:
    'Tasks with no total slack are marked with the critical style and with stripes.',
  expectedBehavior:
    'Only the tasks that would delay the end date are marked, and their ids are reported.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'enabled',
      label: 'Highlight critical path',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'highlight',
      label: 'Highlight style',
      type: 'select',
      default: 'fill',
      options: ['fill', 'outline', 'both'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: ganttChartSources('', ['criticalPath']),
  async render(target, values) {
    await renderGanttChart(
      target,
      {
        tasks: TASKS,
        dependencies: LINKS,
        columns: [
          { field: 'name', width: 160 },
          { field: 'slack', width: 90 },
        ],
        criticalPath: {
          enabled: values['enabled'] === true,
          highlight: values['highlight'] as 'fill',
        },
      },
      (chart) =>
        chart.addEventListener('war-critical-path-change', (event) => {
          const { ids } = (event as CustomEvent<{ ids: string[] }>).detail;
          addStatus(chart, `Critical tasks: ${ids.join(', ')}`);
        }),
    );
  },
};

export default example;
