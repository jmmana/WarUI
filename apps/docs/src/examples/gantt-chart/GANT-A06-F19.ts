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

const TASKS: WarGanttTask[] = Array.from({ length: 10 }, (_, i) => ({
  id: `t${i}`,
  name: `Step ${i + 1}`,
  start: day(1 + i * 2),
  duration: 2,
}));
const TYPES = ['FS', 'SS', 'FF', 'FS', 'SF'] as const;
const LINKS: WarGanttDependency[] = TASKS.slice(1).map((task, i) => ({
  from: `t${i}`,
  to: task.id,
  type: TYPES[i % TYPES.length]!,
  ...(i % 4 === 3 ? { lag: 1 } : {}),
}));

const example: Example = {
  featureId: 'GANT-A06-F19',
  title: 'Successors follow their predecessors',
  description:
    'With `autoSchedule`, a predecessor that moves or grows pushes its successors by link type and lag. `rescheduleAll()` does it for the whole plan.',
  expectedBehavior:
    'Dragging an early step moves the later ones when it is dropped, and one line lists them. Off, they stay.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'auto', label: 'Auto schedule', type: 'checkbox', default: true },
    { name: 'animate', label: 'Animate', type: 'checkbox', default: false },
  ],
  sources: ganttChartSources(' auto-schedule'),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: LINKS,
      autoSchedule: values['auto'] !== false,
      ...(values['animate'] ? { animation: { duration: 300 } } : {}),
    });
    const status = addStatus(chart, 'Rescheduled: nothing yet');
    chart.onTasksRescheduled = (changes) => {
      const ids = changes.map((change) => change.id);
      status.textContent = `Rescheduled ${ids.length}: ${ids.join(', ')}`;
    };
    addButton(chart, 'Reschedule all', () => void chart.rescheduleAll());
  },
};

export default example;
