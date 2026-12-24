import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F21',
  title: 'Predecessors typed as text',
  description:
    '`predecessorsColumn` shows the predecessors as `3FS+2d, 5SS`, by row number or by id, with units `h`, `d`, `w` and `e` before them for elapsed lag. Enter or a double click types them; `parsePredecessors` and `formatPredecessors` do the same from code.',
  expectedBehavior:
    'Typing a valid text draws the links. A wrong token or a loop shows its reason under the cell and changes nothing; the chart has no setting that hides that reason. With "Editable" off no cell opens.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'Id mode',
      type: 'select',
      options: ['rowNumber', 'id'].map((value) => ({ value, label: value })),
      default: 'rowNumber',
    },
    { name: 'editable', label: 'Editable', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources(' predecessors-column'),
  async render(target, values) {
    await renderGanttChart(target, {
      predecessorsColumn: true,
      readOnlyLinks: values['editable'] === false,
      predecessorIdMode: values['mode'] === 'id' ? 'id' : 'rowNumber',
      splitterPosition: 60,
    });
  },
};

export default example;
