import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F18',
  title: 'Axis pointer labels',
  description: 'The crosshair is labelled on both axes.',
  expectedBehavior: 'Tags on the axes show the category and the value.',
  code: '  tooltipOptions: { crosshair: true, axisLabels: true },',
  props: {
    tooltipOptions: { crosshair: true, axisLabels: true },
  },
});
