import type { WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const day = (at: number) =>
  new Date(Date.UTC(2027, 2, at)).toISOString().slice(0, 10);

/** Six tasks over three weeks. */
const TASKS: WarGanttTask[] = [
  'Interviews',
  'Design review',
  'Prototype',
  'Build',
  'Testing',
  'Launch',
].map((name, i) => ({
  id: `t${i}`,
  name,
  start: day(1 + i * 3),
  duration: 3 + (i % 2),
}));

const EVENTS = [
  'war-task-drag-start',
  'war-task-drag',
  'war-task-drag-end',
  'war-task-change',
];

const example: Example = {
  featureId: 'GANT-A10-F01',
  title: 'Drag a bar to move it',
  description:
    'Dragging a bar shifts its start and end by whole days and keeps its duration.',
  expectedBehavior:
    'A ghost follows the pointer; the log lists the drag events and the change.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'move', label: 'Moving', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources('', ['editing']),
  async render(target, values) {
    const log = target.ownerDocument.createElement('ol');
    log.setAttribute('aria-label', 'Event log');
    const chart = await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: [],
      editing: { move: values['move'] === true },
    });
    for (const name of EVENTS)
      chart.addEventListener(name, (event) => {
        const { start, end } = (
          event as CustomEvent<{ start: string; end: string }>
        ).detail;
        const line = log.ownerDocument.createElement('li');
        line.textContent = `${name.slice(4)}: ${start} to ${end}`;
        log.append(line);
      });
    chart.after(log);
    addButton(chart, 'Reset data', () => {
      chart.tasks = [...TASKS];
      log.replaceChildren();
    });
  },
};

export default example;
