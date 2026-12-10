import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A08-F05',
  title: 'Value and axis formatting in tooltips',
  description: 'The tooltip shows currency like the axis.',
  expectedBehavior:
    'Overrides win over the axis format; a null shows the placeholder.',
  code: "  tooltip: { valueFormatter: (v) => usd(v), placeholder: 'no data' },",
  props: {
    yAxis: { labels: { formatter: (v: number) => usd(v) } },
    tooltip: { valueFormatter: (v: number) => usd(v), placeholder: 'no data' },
    setup: (chart, target) => {
      for (const l of ['en', 'de', 'es'])
        button(target, l, () => {
          chart.locale = l;
        });
    },
  },
});
