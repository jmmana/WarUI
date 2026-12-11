import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F08',
  title: 'Step before',
  description: 'Jump at the current x.',
  expectedBehavior: 'The line steps vertically first.',
  code: "  curve: 'stepBefore',",
  props: {
    curve: 'stepBefore',
    setup: (chart, target) => {},
  },
});
