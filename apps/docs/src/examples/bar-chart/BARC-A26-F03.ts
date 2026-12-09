import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F03',
  title: 'Web component',
  description: 'Use <war-bar-chart> with attributes and properties.',
  expectedBehavior: 'The same element works without a framework.',
  code: "  orientation: 'horizontal',\n  showValues: true,",
  props: {
    orientation: 'horizontal',
    showValues: true,
  },
});
