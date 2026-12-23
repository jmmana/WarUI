import type { WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const END = {
  '2 weeks': '2027-03-14',
  '4 weeks': '2027-03-28',
  '3 months': '2027-05-31',
};

/** `count` tasks of a few days each; 2027-03-01 is a Monday. */
const listTasks = (count: number): WarGanttTask[] =>
  Array.from({ length: count }, (_, i) => {
    const day = (i * 3) % 24;
    const date = (at: number) =>
      new Date(Date.UTC(2027, 2, 1 + at)).toISOString().slice(0, 10);
    return {
      id: `t${i}`,
      name: `Task ${i + 1}`,
      start: date(day),
      end: date(day + (i % 4) + 1),
    };
  });

const example: Example = {
  featureId: 'GANT-A01-F01',
  title: 'Table and timeline',
  description:
    'A task table and a timeline side by side, with a splitter between them.',
  expectedBehavior:
    'Each task takes one row at the same height in both panes; with no tasks both panes say so and keep their headers.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'count',
      label: 'Tasks',
      type: 'select',
      default: '8',
      options: ['0', '8', '50'].map((value) => ({ value, label: value })),
    },
    {
      name: 'duration',
      label: 'Duration column',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'range',
      label: 'Timeline range',
      type: 'select',
      default: '4 weeks',
      options: Object.keys(END).map((value) => ({ value, label: value })),
    },
  ],
  sources: ganttChartSources(' splitter-position="40"', [
    'columns',
    'timelineRange',
  ]),
  async render(target, values) {
    await renderGanttChart(
      target,
      {
        tasks: listTasks(Number(values['count'])),
        dependencies: [],
        columns: values['duration']
          ? [{ field: 'name' }, { field: 'duration', width: 100 }]
          : [{ field: 'name' }],
        splitterPosition: 40,
        timelineRange: {
          start: '2027-03-01',
          end: END[values['range'] as keyof typeof END],
        },
      },
      (chart) => {
        chart.onReady = () => addStatus(chart, 'Ready');
      },
    );
  },
};

export default example;
