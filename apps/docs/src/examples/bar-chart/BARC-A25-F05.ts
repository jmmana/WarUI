import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F05',
  title: 'Unified State Object',
  description: 'One state object and one callback for every change.',
  expectedBehavior:
    'Each interaction logs the changed slices and the full state.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple', toolbar: { items: ['orientation', 'dataTable'] }, stateOptions: {},\n  onEvent: 'war-state-change',",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    toolbar: { items: ['orientation', 'dataTable'] },
    stateOptions: {},
    onEvent: 'war-state-change',
  },
});
