import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A10-F01',
  title: 'Move and resize bars',
  description:
    'Drag a bar to move it, its edges to resize it and the triangle to set progress. With the keyboard, Alt and arrows move, Shift and arrows resize, plus and minus change progress.',
  expectedBehavior:
    'Each change fires a cancelable war-task-change with the new dates; dates land on working days.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [],
  sources: ganttChartSources(''),
  async render(target) {
    await renderGanttChart(target);
  },
};

export default example;
