import type { WarGanttZoomLevel } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const LEVELS = [
  'year/quarter',
  'year/month',
  'month/week',
  'week/day',
  'day/6h',
  'day/hour',
].map((value) => ({ value, label: value }));

const example: Example = {
  featureId: 'GANT-A02-F06',
  title: 'Zoom in and zoom out',
  description:
    'The toolbar buttons, `zoomIn()` and `zoomOut()` move one step along the zoom ladder between the two limits.',
  expectedBehavior:
    'Each step keeps the date in the middle; a button says it is unavailable at its limit.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'min',
      label: 'Widest level',
      type: 'select',
      default: 'year/quarter',
      options: LEVELS,
    },
    {
      name: 'max',
      label: 'Closest level',
      type: 'select',
      default: 'day/hour',
      options: LEVELS,
    },
  ],
  sources: ganttChartSources(' zoom-level="week/day"'),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      zoomLevel: 'week/day',
      minZoomLevel: values['min'] as WarGanttZoomLevel,
      maxZoomLevel: values['max'] as WarGanttZoomLevel,
    });
    const status = addStatus(chart, `Level: ${chart.zoomLevel}`);
    chart.addEventListener('war-zoom-change', (event) => {
      const { to } = (event as CustomEvent<{ to: string }>).detail;
      status.textContent = `Level: ${to}`;
    });
  },
};

export default example;
