import type { WarGanttDependency, WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const day = (at: number) =>
  new Date(Date.UTC(2027, 2, at)).toISOString().slice(0, 10);

/** Each task starts before the one it depends on has finished. */
const TASKS: WarGanttTask[] = [
  'Survey',
  'Permits',
  'Foundations',
  'Frame',
  'Roof',
  'Wiring',
  'Plaster',
  'Handover',
].map((name, i) => ({
  id: `t${i}`,
  name,
  start: day(1 + i * 2),
  duration: 4,
}));

const LINKS: WarGanttDependency[] = TASKS.slice(1).map((task, i) => ({
  from: `t${i}`,
  to: task.id,
}));

const example: Example = {
  featureId: 'GANT-A07-F01',
  title: 'Opt-in automatic scheduling',
  description:
    'Off by default: the dates are the ones given. `scheduling.enabled` or `recalculate()` moves each successor after its predecessor.',
  expectedBehavior:
    'Turning it on moves the successors and a line says how many; turning it off keeps the new dates.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'enabled',
      label: 'Automatic scheduling',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: ganttChartSources('', ['scheduling']),
  async render(target, values) {
    const chart = await renderGanttChart(
      target,
      {
        tasks: TASKS,
        dependencies: LINKS,
        scheduling: { enabled: values['enabled'] === true },
      },
      (element) => {
        element.onScheduleComplete = ({ changes }) => {
          status.textContent = `Tasks moved: ${changes.length}`;
        };
      },
    );
    const status = addStatus(chart, 'Tasks moved: 0');
    addButton(chart, 'Recalculate now', () => void chart.recalculate());
  },
};

export default example;
