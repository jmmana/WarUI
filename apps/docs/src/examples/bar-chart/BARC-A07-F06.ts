import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F06',
  title: 'Locale number formatting',
  description: 'Intl options for labels.',
  expectedBehavior: 'Labels show German decimals.',
  code: "  locale: 'de-DE', dataLabels: { format: { minimumFractionDigits: 2 } },",
  props: {
    locale: 'de-DE',
    dataLabels: { format: { minimumFractionDigits: 2 } },
  },
});
