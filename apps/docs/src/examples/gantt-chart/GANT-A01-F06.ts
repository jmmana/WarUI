import type { Example } from '../../lib/examples.js';
import {
  addButton,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F06',
  title: 'Collapse and expand',
  description:
    'Either pane closes to nothing and comes back at the width it had.',
  expectedBehavior:
    'The buttons on the splitter, Enter, a double click or the buttons under the chart close and open a pane.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'press',
      label: 'Double click',
      type: 'select',
      default: 'none',
      options: ['none', 'grid', 'timeline'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      layout: {
        collapsible: true,
        splitterDoubleClick: values['press'] as 'none',
      },
    });
    addButton(chart, 'Expand', () => chart.expandPane());
    addButton(chart, 'Collapse timeline', () => chart.collapsePane('timeline'));
    addButton(chart, 'Collapse grid', () => chart.collapsePane('grid'));
  },
};

export default example;
