import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F07',
  title: 'Table only, timeline only or both',
  description: 'Choose which panes the chart shows.',
  expectedBehavior:
    'With one pane there is no splitter and it takes the whole width; the selected task and the scroll stay. The change is announced.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'paneMode',
      label: 'Pane mode',
      type: 'select',
      default: 'split',
      options: ['split', 'grid', 'timeline'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      layout: { paneMode: values['paneMode'] as 'split' },
    });
    const status = addStatus(chart);
    chart.onPaneModeChange = ({ mode }) => {
      status.textContent = `Pane mode: ${mode}`;
    };
  },
};

export default example;
