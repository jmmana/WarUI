import type { WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const day = (at: number) =>
  new Date(Date.UTC(2027, 2, at)).toISOString().slice(0, 10);

const NAMES = ['Build', 'Test', 'Review', 'Deploy'];
const TASKS: WarGanttTask[] = NAMES.map((name, i) => ({
  id: name.toLowerCase(),
  name,
  start: day(1 + i * 3),
  duration: 3,
}));
const LINKS = TASKS.slice(1).map((task, i) => ({
  from: TASKS[i]!.id,
  to: task.id,
}));

const example: Example = {
  featureId: 'GANT-A06-F15',
  title: 'No circular links',
  description:
    'A link that would close a loop is refused when drawn, typed or added by code; `onCycleDetected` receives the path. `allowCycles` adds it and marks it.',
  expectedBehavior:
    'The loop lights up for a moment and the line under the chart names its tasks.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'detect',
      label: 'Cycle detection',
      type: 'checkbox',
      default: true,
    },
    { name: 'allow', label: 'Only warn', type: 'checkbox', default: false },
  ],
  sources: ganttChartSources(''),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: LINKS,
      cycleDetection: values['detect'] !== false,
      allowCycles: values['allow'] === true,
    });
    const status = addStatus(chart, 'No loop asked for yet');
    chart.onCycleDetected = (path) => {
      const names = path.map((id) => TASKS.find((t) => t.id === id)!.name);
      status.textContent = `Would close a loop: ${names.join(' → ')}`;
    };
    addButton(chart, 'Link Deploy back to Build', () =>
      chart.addLink({ source: 'deploy', target: 'build' }),
    );
  },
};

export default example;
