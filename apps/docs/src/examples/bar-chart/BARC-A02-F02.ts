import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F02',
  title: 'Group spacing',
  description: 'Space bars inside a group.',
  expectedBehavior: 'A visible gap separates sales and costs.',
  code: '  series: twoSeries, barPadding: 0.3, barMaxWidth: 20,',
  props: { series: twoSeries, barPadding: 0.3, barMaxWidth: 20 },
});
