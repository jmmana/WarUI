import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F04',
  title: 'Resizable splitter',
  description:
    'Drag the splitter with a mouse, pen or finger inside the limits you give.',
  expectedBehavior:
    'The panes resize with the pointer, or a line shows the new place when deferred. Escape gives the drag up. Each step is written under the chart.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'resizable', label: 'Resizable', type: 'checkbox', default: true },
    { name: 'gridMin', label: 'gridMinWidth', type: 'number', default: 150 },
    { name: 'gridMax', label: 'gridMaxWidth', type: 'number', default: 600 },
    {
      name: 'laneMin',
      label: 'timelineMinWidth',
      type: 'number',
      default: 200,
    },
    {
      name: 'preview',
      label: 'Preview',
      type: 'select',
      default: 'live',
      options: ['live', 'deferred'].map((value) => ({ value, label: value })),
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      layout: {
        resizableSplitter: Boolean(values['resizable']),
        gridMinWidth: Number(values['gridMin']),
        gridMaxWidth: Number(values['gridMax']),
        timelineMinWidth: Number(values['laneMin']),
        splitterPreview: values['preview'] as 'live',
      },
    });
    const log = addStatus(chart);
    const report =
      (step: string) =>
      ({ width, percent }: { width: number; percent: number }) => {
        log.textContent = `${step}: ${width}px (${percent}%)`;
      };
    chart.onSplitterResizeStart = report('start');
    chart.onSplitterResize = report('move');
    chart.onSplitterResizeEnd = report('end');
  },
};

export default example;
