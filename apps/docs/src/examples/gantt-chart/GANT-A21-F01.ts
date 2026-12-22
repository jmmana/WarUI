import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
  createLargePlan,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A21-F01',
  title: '5,000 tasks',
  description: 'Only the rows and days in view are in the page.',
  expectedBehavior:
    'Scrolling stays smooth and the keyboard reaches every row.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [],
  sources: ganttChartSources(''),
  async render(target) {
    await renderGanttChart(target, { ...createLargePlan(5000) });
  },
};

export default example;
