import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F02',
  title: 'Several series on one x field',
  description: 'Each series maps a different y field.',
  expectedBehavior: 'Net and cost are drawn over the same months.',
  code: "  series: [{ yField: 'net' }, { yField: 'cost' }],",
  props: {
    setup: (chart, target) => {},
  },
});
