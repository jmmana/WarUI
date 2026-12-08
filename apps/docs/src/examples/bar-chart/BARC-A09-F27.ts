import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F27',
  title: 'RTL tooltip',
  description: 'Tooltip content follows the chart direction.',
  expectedBehavior:
    'The shared tooltip reads right to left with Arabic digits.',
  code: "  series: twoSeries, tooltipMode: 'shared', textDirection: 'rtl', locale: 'ar-EG', tooltipOptions: { showTotal: true, totalLabel: 'المجموع' },",
  props: {
    series: twoSeries,
    tooltipMode: 'shared',
    textDirection: 'rtl',
    locale: 'ar-EG',
    tooltipOptions: { showTotal: true, totalLabel: 'المجموع' },
  },
});
