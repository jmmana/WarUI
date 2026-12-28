import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F21',
  title: 'Row virtualization',
  description:
    'Only the rows in view, and a few more, are in the page: the same ones in both panes.',
  expectedBehavior:
    'Twenty thousand tasks scroll with few rows mounted; the line under the chart counts them.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'virtual',
      label: 'Virtualization',
      type: 'checkbox',
      default: true,
    },
    { name: 'buffer', label: 'Row buffer', type: 'number', default: 6 },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const virtualize = Boolean(values['virtual']);
    // Without virtualization every row is mounted: keep that list short.
    const chart = await renderGanttChart(target, {
      ...createLargePlan(virtualize ? 20_000 : 500),
      layout: {
        virtualizeRows: virtualize,
        rowBuffer: Number(values['buffer']),
      },
    });
    const status = addStatus(chart);
    chart.onVirtualRangeChange = ({ startIndex, endIndex }) => {
      status.textContent = `Rows mounted: ${endIndex - startIndex + 1} (${startIndex} to ${endIndex})`;
    };
    chart.requestUpdate();
  },
};

export default example;
