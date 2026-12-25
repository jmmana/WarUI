import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F03',
  title: 'Initial splitter position',
  description:
    'The first width of the table, in pixels or as a share of the chart.',
  expectedBehavior:
    'A share follows the width of the chart; pixels stay as they are and only the timeline changes. Out of range values are kept inside the limits.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'unit',
      label: 'Unit',
      type: 'select',
      default: '%',
      options: ['%', 'px'].map((value) => ({ value, label: value })),
    },
    { name: 'position', label: 'Position', type: 'number', default: 40 },
    {
      name: 'width',
      label: 'Container width (400 to 1600)',
      type: 'number',
      default: 900,
    },
  ],
  sources: ganttChartSources(' splitter-position="40" splitter-unit="%"'),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      splitterPosition: Number(values['position']),
      splitterUnit: values['unit'] as 'px',
    });
    chart.style.inlineSize = `${Number(values['width'])}px`;
  },
};

export default example;
