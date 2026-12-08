import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F03',
  title: 'Compact notation',
  description: 'Short numbers per locale.',
  expectedBehavior: 'Millions are abbreviated.',
  code: "  data: [{ month: 'Jan', sales: 1234567 }, { month: 'Feb', sales: 2345678 }, { month: 'Mar', sales: 987654 }], numberOptions: { notation: 'compact' }, showValues: true, locale: 'es-ES',",
  props: {
    data: [
      { month: 'Jan', sales: 1234567 },
      { month: 'Feb', sales: 2345678 },
      { month: 'Mar', sales: 987654 },
    ],
    numberOptions: { notation: 'compact' },
    showValues: true,
    locale: 'es-ES',
  },
});
