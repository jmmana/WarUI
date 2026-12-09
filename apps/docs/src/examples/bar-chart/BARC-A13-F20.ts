import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F20',
  title: 'Edit stacked segments',
  description: 'Edit stacked segments.',
  expectedBehavior:
    'Dragging one segment takes from the other; the total stays.',
  code: "  editing: { enabled: true, stackEditMode: 'redistribute', stackTotalLock: true, segmentMin: 5 }, series: twoSeries, stacked: true, stackTotals: true,",
  props: {
    editing: {
      enabled: true,
      stackEditMode: 'redistribute',
      stackTotalLock: true,
      segmentMin: 5,
    },
    series: twoSeries,
    stacked: true,
    stackTotals: true,
  },
});
