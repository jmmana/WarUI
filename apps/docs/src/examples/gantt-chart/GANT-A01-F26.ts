import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F26',
  title: 'Aligned at any zoom',
  description:
    'Rows, headers and bars stay level on dense screens and at browser zoom.',
  expectedBehavior:
    'Zoom the page and jump to the last row: the names and the bars line up, with snapping on or off.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'scale',
      label: 'Simulated scale (0.67 to 2)',
      type: 'number',
      default: 1.1,
    },
    { name: 'snap', label: 'Pixel snapping', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      ...createLargePlan(2000),
      rowHeight: 37,
      layout: { pixelSnapping: Boolean(values['snap']) },
    });
    chart.style.zoom = String(Number(values['scale']) || 1);
    const log = addStatus(chart);
    chart.onDevicePixelRatioChange = ({ ratio }) => {
      log.textContent = `Pixel ratio: ${ratio}`;
    };
    addButton(chart, 'Jump to the last row', () => {
      void chart.scrollToRow(Number.MAX_SAFE_INTEGER);
    });
  },
};

export default example;
