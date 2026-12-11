import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F12',
  title: 'Typed arrays',
  description: 'Float64Array and similar work as columns or as one series.',
  expectedBehavior: 'The chart plots typed array columns.',
  code: '  data: { t: new Float64Array([1, 2, 3]), v: new Int32Array([4, 5, 6]) },',
  props: {
    data: {
      t: new Float64Array([1, 2, 3, 4]),
      v: new Int32Array([4, 9, 6, 7]),
    } as unknown as unknown[],
    series: [],
    setup: (chart, target) => {},
  },
});
