import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A19-F03',
  title: 'Built-in light and dark themes',
  description: 'Monthly net sales and cost in both themes.',
  expectedBehavior: 'Switching themes changes colors, never the layout.',
  code: "  theme: 'dark', yAxis: { labels: { formatter: (v) => usd(v) } },",
  props: {
    theme: 'light',
    yAxis: { labels: { formatter: (v: number) => usd(v) } },
    tooltip: { valueFormatter: (v: number) => usd(v) },
    setup: (chart, target) => {
      for (const t of ['auto', 'light', 'dark'] as const)
        button(target, t, () => {
          chart.theme = t;
          
        });
    },
  },
});
