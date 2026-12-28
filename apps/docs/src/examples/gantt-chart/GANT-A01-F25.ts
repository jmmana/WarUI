import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F25',
  title: 'Layout events',
  description:
    'One event for each change of layout, and one for a whole batch.',
  expectedBehavior:
    'The log lists each change with its reason. A batch with suspend gives one line, resume.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'suspend',
      label: 'Suspend while updating',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target);
    const log = addStatus(chart);
    const lines: string[] = [];
    chart.onLayoutChange = ({ reason }) => {
      lines.push(reason);
      log.textContent = `Layout changes: ${lines.join(', ')}`;
    };
    addButton(chart, 'Show metrics', () => {
      log.textContent = JSON.stringify(chart.getLayoutMetrics());
    });
    addButton(chart, 'Refresh', () => void chart.refreshLayout());
    addButton(chart, 'Batch update', () => {
      if (values['suspend']) chart.suspendLayout();
      const wide = chart.splitterPosition === 60;
      chart.splitterPosition = wide ? 30 : 60;
      chart.tasks = chart.tasks.slice(0, wide ? 5 : undefined);
      if (values['suspend']) chart.resumeLayout();
    });
  },
};

export default example;
