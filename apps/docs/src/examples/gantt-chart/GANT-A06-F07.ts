import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  GANTT_LINKS,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const LINKS = GANTT_LINKS.map((link, i) => ({ ...link, id: `l${i + 1}` }));

const example: Example = {
  featureId: 'GANT-A06-F07',
  title: 'Select a link',
  description:
    'A press on a connector selects it; `selectLink()` does the same from code and scrolls to it. One link is selected at a time.',
  expectedBehavior:
    'The line under the chart names the selected link; pressing elsewhere or Escape clears it.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'selection',
      label: 'Link selection',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources(''),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      dependencies: LINKS,
      linkSelection: values['selection'] !== false,
    });
    const status = addStatus(chart, 'Selected: none');
    chart.onLinkSelect = (link) => {
      status.textContent = `Selected: ${link.source} to ${link.target}`;
    };
    chart.onLinkDeselect = () => (status.textContent = 'Selected: none');
    addButton(chart, 'Select the last link', () => chart.selectLink('l8'));
  },
};

export default example;
