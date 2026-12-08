import { barChartExample, axisTokens } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F16',
  title: 'Axis tokens',
  description: 'Style the axes with custom properties.',
  expectedBehavior: 'Axis text and line use the primary color.',
  code: "  categoryAxis: { title: 'Month' }, style: axisTokens,",
  props: { categoryAxis: { title: 'Month' }, style: axisTokens },
});
