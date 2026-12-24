import type { Example } from '../../lib/examples.js';
import {
  GANTT_TASKS,
  GANTT_LINKS,
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F20',
  title: 'Links that do not hold',
  description:
    '`showViolations` draws a link whose successor is too early with a warning sign that says by how much; `getViolations()` lists them and `onViolationsChange` tells them.',
  expectedBehavior:
    'Testing starts before the Service API ends: its link is marked. Moving it clears the mark.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'show', label: 'Show violations', type: 'checkbox', default: true },
    { name: 'auto', label: 'Auto-schedule', type: 'checkbox', default: false },
  ],
  sources: ganttChartSources(' show-violations', ['onViolationsChange']),
  async render(target, values) {
    const early = GANTT_TASKS.map((task) =>
      task.id === 'test' ? { ...task, start: '2027-03-22' } : task,
    );
    const chart = await renderGanttChart(target, {
      tasks: early,
      dependencies: GANTT_LINKS,
      showViolations: values['show'] !== false,
      autoSchedule: values['auto'] === true,
    });
    const status = addStatus(chart, '');
    const show = () => {
      const found = chart.getViolations();
      status.textContent = found.length
        ? found.map((v) => `${v.source} to ${v.target}: ${v.days} d`).join(', ')
        : 'Every link holds.';
    };
    chart.onViolationsChange = show;
    show();
    addButton(chart, 'Fix the violations', () => (chart.tasks = GANTT_TASKS));
  },
};

export default example;
