import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F07',
  title: 'Step after',
  description: 'Hold the value until the next x.',
  expectedBehavior: 'The line steps horizontally first.',
  code: "  curve: 'stepAfter',",
  props: {
    curve: 'stepAfter',
    setup: (chart, target) => {},
  },
});
