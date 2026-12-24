import type { WarGanttLink, WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const day = (at: number) =>
  new Date(Date.UTC(2027, 2, at)).toISOString().slice(0, 10);

/** Three phases of work, eight tasks. */
const TASKS: WarGanttTask[] = [
  { id: 'plan', name: 'Plan' },
  { id: 'design', name: 'Design', parentId: 'plan', start: day(1) },
  { id: 'review', name: 'Review', parentId: 'plan', start: day(8) },
  { id: 'make', name: 'Make' },
  { id: 'build', name: 'Build', parentId: 'make', start: day(10) },
  { id: 'test', name: 'Test', parentId: 'make', start: day(17) },
  { id: 'ship', name: 'Ship' },
  { id: 'train', name: 'Training', parentId: 'ship', start: day(22) },
  { id: 'docs', name: 'Guides', parentId: 'ship', start: day(12) },
  { id: 'open', name: 'Opening', parentId: 'ship', start: day(29) },
  { id: 'close', name: 'Close down', parentId: 'ship', start: day(31) },
].map((task) => ('start' in task ? { ...task, duration: 4 } : task));

const LINKS: WarGanttLink[] = [
  { id: 'l1', source: 'design', target: 'review' },
  { id: 'l2', source: 'review', target: 'build' },
  { id: 'l3', source: 'build', target: 'test' },
  { id: 'l4', source: 'test', target: 'train' },
  { id: 'l5', source: 'train', target: 'open' },
];

const example: Example = {
  featureId: 'GANT-A06-F01',
  title: 'Finish-to-start links',
  description:
    'Arrows from the end of each predecessor to the start of its successor, given as `links` with `source` and `target` (or as `dependencies` with `from` and `to`).',
  expectedBehavior:
    'Turning the links off hides every arrow and leaves the data; an added link is drawn at once.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'show', label: 'Show links', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources('', ['links']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: [],
      links: LINKS,
      showLinks: values['show'] !== false,
    });
    addButton(chart, 'Reset data', () => (chart.links = LINKS));
    addButton(chart, 'Add sample FS link', () => {
      chart.links = [...LINKS, { id: 'l6', source: 'docs', target: 'close' }];
    });
  },
};

export default example;
