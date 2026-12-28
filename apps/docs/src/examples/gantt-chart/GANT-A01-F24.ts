import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F24',
  title: 'Right to left',
  description:
    'The whole layout mirrors: the table is on the right and earlier dates are too.',
  expectedBehavior:
    'Panes, headers, scroll, splitter drag and arrow keys mirror; rows stay level.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'direction',
      label: 'Direction',
      type: 'select',
      default: 'rtl',
      options: ['ltr', 'rtl', 'auto'].map((value) => ({ value, label: value })),
    },
  ],
  sources: ganttChartSources(' direction="rtl"'),
  async render(target, values) {
    await renderGanttChart(target, {
      direction: values['direction'] as 'rtl',
    });
  },
};

export default example;
