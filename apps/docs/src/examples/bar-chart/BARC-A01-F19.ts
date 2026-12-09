import {
  barChartExample,
  mixed,
  negativeTokens,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F19',
  title: 'Direction-Aware Styling for Negative Bars',
  description: 'Negative bars can be styled apart.',
  expectedBehavior: 'They use the negative token color and rounded value ends.',
  code: "  data: mixed, style: negativeTokens, cornerRadius: 8, cornerRadiusMode: 'end',",
  props: {
    data: mixed,
    style: negativeTokens,
    cornerRadius: 8,
    cornerRadiusMode: 'end',
  },
});
