import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F09',
  title: 'Collision-Aware Data Label Hiding',
  description: 'Data labels that collide or do not fit are dropped.',
  expectedBehavior: 'Narrow the box: labels disappear instead of overlapping.',
  code: "  data: days, resizable: true, showValues: true, dataLabels: { collision: 'hide', overflow: 'hide' },",
  props: {
    data: days,
    resizable: true,
    showValues: true,
    dataLabels: { collision: 'hide', overflow: 'hide' },
  },
});
