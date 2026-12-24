import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  addButton,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F17',
  title: 'Links across collapsed rows',
  description:
    'Closing a summary moves the links of its tasks to it. `collapsedLinkMode` can merge those between the same rows, with their number and a list on hover, or hide them. The data is not changed.',
  expectedBehavior:
    'Closing "Build" keeps the dependency of Testing on it. In merge mode one connector stands for the two, marked 2.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'Collapsed link mode',
      type: 'select',
      options: ['reroute', 'merge', 'hide'].map((value) => ({
        value,
        label: value,
      })),
      default: 'merge',
    },
    {
      name: 'count',
      label: 'Show the number',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources(' collapsed-link-mode="merge"'),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      dependencies: GANTT_LINKS,
      collapsedLinkMode: String(values['mode'] ?? 'merge') as 'merge',
      showMergedLinkCount: values['count'] !== false,
    });
    chart.collapse('build');
    addButton(chart, 'Expand all', () => chart.expandAll());
    addButton(chart, 'Collapse Build', () => chart.collapse('build'));
  },
};

export default example;
