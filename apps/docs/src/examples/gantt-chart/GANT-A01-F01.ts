import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F01',
  title: 'Table and timeline',
  description:
    'An outline of tasks on one side and their bars on the other, with a divider that can be dragged or moved with the arrow keys.',
  expectedBehavior:
    'Rows stay aligned while scrolling; summaries open and close; on a narrow screen one pane shows at a time.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [],
  sources: ganttChartSources(''),
  async render(target) {
    await renderGanttChart(target);
  },
};

export default example;
