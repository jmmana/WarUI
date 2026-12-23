import type {
  WarGanttDependency,
  WarGanttLinkType,
  WarGanttTask,
} from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const PAIRS = [
  ['FS', 'Design', 'Development'],
  ['SS', 'Development', 'Testing'],
  ['FF', 'Release prep', 'Documentation'],
  ['SF', 'New shift', 'Old shift'],
] as const;

const day = (at: number) =>
  new Date(Date.UTC(2027, 2, at)).toISOString().slice(0, 10);

const TYPES = ['FS', 'SS', 'FF', 'SF'].map((value) => ({
  value,
  label: value,
}));

const example: Example = {
  featureId: 'GANT-A06-F02',
  title: 'The four dependency types',
  description:
    'Finish-to-start, start-to-start, finish-to-finish and start-to-finish links, each leaving and entering at its own edge. `type` takes any case, or 0 to 3 for FS, SS, FF and SF.',
  expectedBehavior:
    'Changing a type redraws its connector; screen readers hear the type in words.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    ...PAIRS.map(([type], i) => ({
      name: `pair${i}`,
      label: `Pair ${i + 1}`,
      type: 'select' as const,
      default: type as string,
      options: TYPES,
    })),
    {
      name: 'labels',
      label: 'Show type labels',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources(''),
  async render(target, values) {
    const tasks: WarGanttTask[] = [];
    const dependencies: WarGanttDependency[] = [];
    PAIRS.forEach(([, first, second], i) => {
      const type = values[`pair${i}`] as WarGanttLinkType;
      const label = values['labels'] ? `${type}: ` : '';
      tasks.push(
        {
          id: `a${i}`,
          name: label + first,
          start: day(3 + i * 2),
          duration: 4,
        },
        {
          id: `b${i}`,
          name: label + second,
          start: day(9 + i * 2),
          duration: 4,
        },
      );
      dependencies.push({ from: `a${i}`, to: `b${i}`, type });
    });
    await renderGanttChart(target, { tasks, dependencies });
  },
};

export default example;
