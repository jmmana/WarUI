import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F15',
  title: 'Follows its container',
  description:
    'The layout follows the width and height of the chart, not only of the window.',
  expectedBehavior:
    'With observation off the chart waits for refreshLayout(). A chart first drawn hidden lays out when shown.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'width', label: 'Container width', type: 'number', default: 900 },
    {
      name: 'observe',
      label: 'Observe resize',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      splitterPosition: 40,
      layout: { observeResize: Boolean(values['observe']) },
    });
    chart.style.resize = 'horizontal';
    chart.style.overflow = 'auto';
    chart.style.inlineSize = `${Number(values['width'])}px`;
    const status = addStatus(chart);
    chart.onContainerResize = ({ width, height }) => {
      status.textContent = `${Math.round(width)} by ${Math.round(height)}`;
    };
    addButton(chart, 'Refresh layout', () => chart.refreshLayout());
    addButton(chart, 'Hide or show', () => {
      chart.hidden = !chart.hidden;
    });
  },
};

export default example;
