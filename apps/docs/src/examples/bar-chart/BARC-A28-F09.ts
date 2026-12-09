import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F09',
  title: 'Locale and timezone pinning for formatted output',
  description: 'Pin locale and time zone for stable output.',
  expectedBehavior: "Output does not depend on the visitor's settings.",
  code: "  locale: 'de-DE', showValues: true, numberFormat: 'currency', currency: 'EUR', dateOptions: { timeZone: 'UTC' },",
  props: {
    locale: 'de-DE',
    showValues: true,
    numberFormat: 'currency',
    currency: 'EUR',
    dateOptions: { timeZone: 'UTC' },
  },
});
