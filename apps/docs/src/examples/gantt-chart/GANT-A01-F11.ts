import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F11',
  title: 'Horizontal scrolling',
  description: 'The table and the timeline scroll sideways on their own.',
  expectedBehavior:
    'Scrolling one pane leaves the other in place, and each header moves with its rows.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'offsets',
      label: 'Show scroll offsets',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources(' splitter-position="35"', ['columns']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      splitterPosition: 35,
      columns: ['name', 'start', 'end', 'duration', 'progress', 'category'].map(
        (field) => ({ field, width: 130 }),
      ),
      timelineRange: { start: '2027-01-01', end: '2027-12-31' },
    });
    const status = addStatus(chart);
    const show = () => {
      if (!values['offsets']) return;
      status.textContent = `Table ${Math.round(chart.gridScrollLeft)}, timeline ${Math.round(chart.timelineScrollLeft)}`;
    };
    chart.onGridHorizontalScroll = show;
    chart.onTimelineHorizontalScroll = show;
    addButton(chart, 'Reset table scroll', () => {
      chart.gridScrollLeft = 0;
    });
    addButton(chart, 'Reset timeline scroll', () => {
      chart.timelineScrollLeft = 0;
    });
  },
};

export default example;
