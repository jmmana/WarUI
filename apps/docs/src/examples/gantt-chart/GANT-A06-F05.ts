import type { WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const day = (at: number) =>
  new Date(Date.UTC(2027, 2, at)).toISOString().slice(0, 10);

const TASKS: WarGanttTask[] = [
  'Design',
  'Build',
  'Test',
  'Document',
  'Train',
  'Release',
].map((name, i) => ({
  id: `t${i}`,
  name,
  start: day(1 + i * 3),
  duration: 3,
}));

const example: Example = {
  featureId: 'GANT-A06-F05',
  title: 'Draw links by dragging',
  description:
    'Drag from a dot at the end of a bar to another bar: the two ends say the type. The keyboard does the same with L, then Enter or 1 to 4 on the successor.',
  expectedBehavior:
    'A dashed line follows the pointer; letting go over a bar adds the link and logs it, over empty space or with Escape it adds nothing.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'draw', label: 'Link drawing', type: 'checkbox', default: true },
    {
      name: 'always',
      label: 'Handles always in sight',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: ganttChartSources(''),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: [],
      linkDrawing: values['draw'] !== false,
      showConnectorHandles: values['always'] ? 'always' : 'hover',
    });
    const status = addStatus(chart, 'onLinkCreate: nothing yet');
    const log: string[] = [];
    chart.onLinkCreate = (link) => {
      log.unshift(`${link.source} to ${link.target}, ${String(link.type)}`);
      status.textContent = `onLinkCreate: ${log.slice(0, 5).join('; ')}`;
    };
  },
};

export default example;
