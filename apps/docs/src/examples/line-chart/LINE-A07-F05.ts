import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F05',
  title: 'Tick label formatter',
  description: "Format the Y tick labels with the host's currency.",
  expectedBehavior: 'Ticks keep their positions; only the text changes.',
  code: '  yAxis: { labels: { formatter: (v) => usd(v) } },',
  props: { yAxis: { labels: { formatter: (v: number) => usd(v) } } },
});
