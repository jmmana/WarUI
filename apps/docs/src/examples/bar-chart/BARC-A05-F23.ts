import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F23',
  title: 'Domain transitions on data update',
  description:
    'domainMode grow-only expands the axis for larger data but never shrinks it.',
  expectedBehavior:
    'Large values grow the domain; small values afterwards keep it. The event logs previous, next and reason.',
  code: "  valueAxis: { domainMode: 'grow-only', transitionDuration: 300 },",
  props: {
    experimental: true,
    valueAxis: { domainMode: 'grow-only', transitionDuration: 300 },
    onEvent: 'war-value-domain-change',
    buttons: [
      [
        'Large values',
        (chart: { data: unknown }) =>
          (chart.data = [
            { month: 'Jan', sales: 900 },
            { month: 'Feb', sales: 700 },
          ]),
      ],
      [
        'Small values',
        (chart: { data: unknown }) =>
          (chart.data = [
            { month: 'Jan', sales: 20 },
            { month: 'Feb', sales: 35 },
          ]),
      ],
    ],
  },
});
