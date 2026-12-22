import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F02',
  title: 'Dependencies and linking',
  description:
    'Finish-to-start, start-to-start, finish-to-finish and start-to-finish links with lag. Drag from the dot at an end of a bar, or press L and Enter.',
  expectedBehavior:
    'A link that would go in a circle is refused; Delete removes a selected link.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [],
  sources: ganttChartSources(''),
  async render(target) {
    await renderGanttChart(target);
  },
};

export default example;
