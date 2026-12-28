import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F02',
  title: 'Pane order',
  description: 'The task table can sit before or after the timeline.',
  expectedBehavior:
    'The panes swap without loading the data again, the splitter stays between them and both keep their scroll.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'position',
      label: 'gridPosition',
      type: 'select',
      default: 'start',
      options: ['start', 'end'].map((value) => ({ value, label: value })),
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target);
    const apply = () => {
      chart.layout = { gridPosition: values['position'] as 'start' };
    };
    apply();
  },
};

export default example;
