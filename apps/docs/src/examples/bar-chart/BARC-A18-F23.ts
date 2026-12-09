import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F23',
  title: 'Formatter hook',
  description: 'Own formatter with the locale.',
  expectedBehavior: 'Ticks carry the locale tag.',
  code: "  locale: 'en-GB', valueFormatter: (value, { locale }) => `${value} (${locale})`, showValues: true, orientation: 'horizontal',",
  props: {
    locale: 'en-GB',
    valueFormatter: (value, { locale }) => `${value} (${locale})`,
    showValues: true,
    orientation: 'horizontal',
  },
});
