import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F08',
  title: 'Paint order apart from legend order',
  description: 'zIndex paints a series above the others.',
  expectedBehavior: 'Net is listed first but painted on top.',
  code: "  series: [{ yField: 'net', zIndex: 2 }, { yField: 'cost' }],",
  props: {
    series: [
      { yField: 'net', name: 'Net', zIndex: 2, stroke: { width: 6 } },
      { yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {},
  },
});
