import {
  barChartExample,
  mixed,
  negativeTokens,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F12',
  title: 'Negative styling',
  description: 'A token for negative fills.',
  expectedBehavior: 'Negative bars use the warning color.',
  code: '  data: mixed, style: negativeTokens,',
  props: { data: mixed, style: negativeTokens },
});
