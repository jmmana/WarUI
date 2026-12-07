import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F07',
  title: 'Locale-aware number formats',
  description: 'Use decimal, compact, percent or currency presets.',
  expectedBehavior: 'Values are euros written the German way.',
  code: "  numberFormat: 'currency',\n  currency: 'EUR',\n  locale: 'de-DE',",
  props: {
    numberFormat: 'currency',
    currency: 'EUR',
    locale: 'de-DE',
  },
});
