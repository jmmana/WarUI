import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F18',
  title: 'Responsive Toolbar Overflow',
  description:
    'Low-priority tools move into a More menu when the chart is narrow.',
  expectedBehavior:
    'Drag the dashed box narrower: tools collapse and return when it widens.',
  code: "  data: days, resizable: true,\n  toolbar: { items: [{ id: 'zoomIn', priority: 6 }, { id: 'zoomOut', priority: 5 }, { id: 'reset', priority: 4 }, { id: 'export', priority: 1 }, { id: 'orientation', priority: 2 }, { id: 'dataTable', priority: 3 }], overflow: { alwaysShow: ['zoomIn'] } },\n  setup: (chart) => { chart.style.maxWidth = '100%'; chart.width = 150; },",
  props: {
    data: days,
    resizable: true,
    toolbar: {
      items: [
        { id: 'zoomIn', priority: 6 },
        { id: 'zoomOut', priority: 5 },
        { id: 'reset', priority: 4 },
        { id: 'export', priority: 1 },
        { id: 'orientation', priority: 2 },
        { id: 'dataTable', priority: 3 },
      ],
      overflow: { alwaysShow: ['zoomIn'] },
    },
    setup: (chart) => {
      chart.style.maxWidth = '100%';
      chart.width = 150;
    },
  },
});
