import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A23-F15',
  title: 'Right to left',
  description:
    'In a right-to-left page the table sits on the right and time runs to the left.',
  expectedBehavior: 'Arrow keys and dragging follow the direction on screen.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [],
  sources: ganttChartSources(''),
  async render(target) {
    await renderGanttChart(target, { dir: 'rtl' });
  },
};

export default example;
