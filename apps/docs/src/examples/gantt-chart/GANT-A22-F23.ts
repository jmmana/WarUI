import type { WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  GANTT_TASKS,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const STATUSES = ['on-track', 'at-risk', 'late'];

const TASKS: WarGanttTask[] = GANTT_TASKS.map((task, i) =>
  task.start ? { ...task, status: STATUSES[i % STATUSES.length]! } : task,
);

const example: Example = {
  featureId: 'GANT-A22-F23',
  title: 'Signs besides colour',
  description:
    'Every status has a pattern, an icon and a name; critical bars have a double border, conflicts a dashed one, and the selected row a check mark. The legend says what each means. To check it without colour in Chrome or Edge: DevTools, Rendering, Emulate vision deficiencies, achromatopsia.',
  expectedBehavior:
    'In grey every state can still be told apart. The "Scope" link to "Design" shows a conflict when "Design" starts too early.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'vision',
      label: 'Show in grey',
      type: 'checkbox',
      default: false,
    },
    { name: 'patterns', label: 'Patterns', type: 'checkbox', default: true },
    { name: 'icons', label: 'Icons', type: 'checkbox', default: true },
    {
      name: 'statusText',
      label: 'Status as text',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: ganttChartSources('', ['theme', 'a11y', 'legend']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: GANTT_LINKS,
      criticalPath: true,
      showBaseline: true,
      legend: { visible: true },
      theme: {
        statusPatterns: values['patterns'] === true,
        statusIcons: values['icons'] === true,
      },
      a11y: { showStatusText: values['statusText'] === true },
    });
    chart.style.filter = values['vision'] === true ? 'grayscale(1)' : '';
    chart.style.setProperty('--war-gantt-height', '480px');
  },
};

export default example;
