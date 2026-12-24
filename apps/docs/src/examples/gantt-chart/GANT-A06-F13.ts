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

/**
 * The grid the routing works on, drawn behind the lines: the edge between two
 * rows and, fainter, the lanes a level run may take beside it.
 */
function renderGrid(
  chart: HTMLElement & { rowHeight: number },
  spacing: number,
) {
  const height = chart.rowHeight;
  // Bars are 18 pixels tall: the lanes stay in the gap left between two rows.
  const reach = (height - 18) / 2 - 1;
  const line = (at: number, color: string) =>
    `linear-gradient(transparent ${at}px, ${color} ${at}px ${at + 1}px, transparent ${at + 1}px)`;
  const faint = 'color-mix(in srgb, currentColor 25%, transparent)';
  const lines = [line(0, 'currentColor')];
  for (let at = spacing; at <= reach; at += spacing)
    lines.push(line(at, faint), line(height - at, faint));
  const style = chart.ownerDocument.createElement('style');
  style.textContent = `.links { background: ${lines.join()}; background-size: 100% ${height}px; }`;
  chart.shadowRoot!.append(style);
}

const example: Example = {
  featureId: 'GANT-A06-F13',
  title: 'Lines round the bars',
  description:
    'With `linkAvoidBars` orthogonal links run between the rows and come down where no bar is. `linkSegmentSpacing` keeps side by side lines apart, lines of one bar edge share a trunk, and `linkRoutingBudget` limits how many rows are searched. The routing grid shows the row edges and lanes used.',
  expectedBehavior:
    'Turn avoidance on: no line runs through a bar it does not join, and lines side by side are apart or joined.',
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
    { name: 'grid', label: 'Routing grid', type: 'checkbox', default: false },
  ],
  sources: ganttChartSources(' link-avoid-bars'),
  async render(target, values) {
    const spacing = Number(values['spacing'] ?? 4);
    const chart = await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: LINKS,
      today: '2027-03-01',
      linkAvoidBars: values['avoid'] !== false,
      linkSegmentSpacing: spacing,
    });
    if (values['grid'] === true) renderGrid(chart, spacing);
  },
};

export default example;
