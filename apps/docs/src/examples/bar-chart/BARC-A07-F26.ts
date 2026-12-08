import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F26',
  title: 'RTL labels',
  description: 'Mirrored horizontal bars put labels past their left end.',
  expectedBehavior:
    'Bars grow to the left and each value sits beyond the end of its bar.',
  code: "  orientation: 'horizontal', textDirection: 'rtl', locale: 'ar-EG', dataLabels: {},",
  props: {
    orientation: 'horizontal',
    textDirection: 'rtl',
    locale: 'ar-EG',
    dataLabels: {},
  },
});
