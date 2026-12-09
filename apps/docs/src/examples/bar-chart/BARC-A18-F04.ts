import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F04',
  title: 'Currency',
  description: 'Any ISO currency.',
  expectedBehavior: 'Values are shown in euros.',
  code: "  numberFormat: 'currency', currency: 'EUR', locale: 'de-DE', showValues: true,",
  props: {
    numberFormat: 'currency',
    currency: 'EUR',
    locale: 'de-DE',
    showValues: true,
  },
});
