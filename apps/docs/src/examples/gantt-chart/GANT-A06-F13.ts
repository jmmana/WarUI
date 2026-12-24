import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

/** Short bars with long ones between, so that straight lines would cross. */
const TASKS = Array.from({ length: 12 }, (_, i) => ({
  id: `t${i}`,
  name: `Task ${i + 1}`,
  start: `2027-03-${String(1 + (i % 4) * 2).padStart(2, '0')}`,
  duration: i % 3 === 1 ? 9 : 2,
}));
const LINKS = [
  { from: 't0', to: 't7' },
  { from: 't0', to: 't11' },
  { from: 't3', to: 't9' },
  { from: 't4', to: 't10' },
];

const example: Example = {
  featureId: 'GANT-A06-F13',
  title: 'Lines round the bars',
  description:
    'With `linkAvoidBars` orthogonal links run between the rows and come down where no bar is; `linkSegmentSpacing` keeps them apart and `linkRoutingBudget` limits how many rows are searched.',
  expectedBehavior:
    'Turn avoidance on: no line runs through a bar it does not join, and lines side by side are apart.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'avoid', label: 'Avoid bars', type: 'checkbox', default: true },
    {
      name: 'spacing',
      label: 'Spacing',
      type: 'select',
      options: ['4', '8', '12'].map((value) => ({ value, label: value })),
      default: '4',
    },
  ],
  sources: ganttChartSources(' link-avoid-bars'),
  async render(target, values) {
    await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: LINKS,
      today: '2027-03-01',
      linkAvoidBars: values['avoid'] !== false,
      linkSegmentSpacing: Number(values['spacing'] ?? 4),
    });
  },
};

export default example;
