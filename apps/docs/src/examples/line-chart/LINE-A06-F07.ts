import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F07',
  title: 'Long category labels',
  description: 'Labels that do not fit turn, wrap or are skipped.',
  expectedBehavior: 'No label covers another.',
  code: `  xAxis: { labels: { overflow: 'auto', maxWidth: 80 } }`,
  props: {
    data: monthly.map((d) => ({ ...d, month: `${d.month} sales period` })),
    series: [{ yField: 'net', name: 'Net' }],
    xAxis: { labels: { overflow: 'auto', maxWidth: 80 } },
  },
});
