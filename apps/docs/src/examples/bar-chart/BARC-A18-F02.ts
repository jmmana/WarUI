import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F02',
  title: 'Localized numbers',
  description: 'Axis and labels share the locale.',
  expectedBehavior: 'Spanish separators on ticks and labels.',
  code: "  data: [{ month: 'Jan', sales: 1234567 }, { month: 'Feb', sales: 2345678 }, { month: 'Mar', sales: 987654 }], showValues: true, locale: 'es-ES',",
  props: {
    data: [
      { month: 'Jan', sales: 1234567 },
      { month: 'Feb', sales: 2345678 },
      { month: 'Mar', sales: 987654 },
    ],
    showValues: true,
    locale: 'es-ES',
  },
});
