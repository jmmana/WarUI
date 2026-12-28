import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F17',
  title: 'Frozen columns',
  description:
    'The first columns stay in place while the others scroll under them.',
  expectedBehavior:
    'Scroll the table sideways. When the frozen columns are wider than the table, nothing stays.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'count',
      label: 'Frozen columns (0 to 3)',
      type: 'number',
      default: 1,
    },
    { name: 'width', label: 'Table width (px)', type: 'number', default: 420 },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    await renderGanttChart(target, {
      splitterPosition: Number(values['width']),
      splitterUnit: 'px',
      columns: [
        { field: 'name', width: 200 },
        { field: 'start', width: 110 },
        { field: 'end', width: 110 },
        { field: 'duration', width: 90 },
        { field: 'progress', width: 90 },
        { field: 'id', width: 110 },
        { field: 'parentId', width: 110 },
        { field: 'type', width: 100 },
      ],
      layout: { frozenColumnCount: Number(values['count']) },
    });
  },
};

export default example;
