import type { WarGanttChart, WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const day = (at: number) =>
  new Date(Date.UTC(2027, 2, at)).toISOString().slice(0, 10);

/** `shift` days move the current dates of Design away from its plan. */
const listTasks = (shift: number): WarGanttTask[] => [
  {
    id: 'brief',
    name: 'Brief (on time)',
    start: day(1),
    end: day(4),
    baselineStart: day(1),
    baselineEnd: day(4),
  },
  {
    id: 'design',
    name: 'Design (moves)',
    start: day(5 + shift),
    end: day(10 + shift),
    baselineStart: day(5),
    baselineEnd: day(10),
  },
  {
    id: 'build',
    name: 'Build (early)',
    start: day(9),
    end: day(16),
    baselineStart: day(11),
    baselineEnd: day(19),
  },
  { id: 'extra', name: 'Extra (no baseline)', start: day(12), end: day(15) },
  {
    id: 'release',
    name: 'Release',
    type: 'milestone',
    start: day(22),
    baselineStart: day(20),
  },
];

const options = (...values: string[]) =>
  values.map((value) => ({ value, label: value }));

const example: Example = {
  featureId: 'GANT-A03-F11',
  title: 'Baseline overlay',
  description:
    'The planned dates of each task, below, behind or above its bar, on the same time scale.',
  expectedBehavior:
    'Shifting Design leaves its baseline where it was; a task without a baseline shows none.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'show', label: 'Baseline', type: 'checkbox', default: true },
    {
      name: 'position',
      label: 'Position',
      type: 'select',
      default: 'below',
      options: options('below', 'behind', 'above'),
    },
    {
      name: 'style',
      label: 'Style',
      type: 'select',
      default: 'line',
      options: options('line', 'bar', 'outline'),
    },
    {
      name: 'shift',
      label: 'Shift Design (days)',
      type: 'number',
      default: 3,
      min: -3,
      max: 10,
    },
  ],
  sources: ganttChartSources(' show-baseline baseline-position="below"'),
  async render(target, values) {
    await renderGanttChart(target, {
      tasks: listTasks(Number(values['shift'])),
      dependencies: [],
      showBaseline: values['show'] === true,
      baselinePosition: values['position'] as WarGanttChart['baselinePosition'],
      baselineStyle: values['style'] as WarGanttChart['baselineStyle'],
    });
  },
};

export default example;
