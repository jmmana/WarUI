import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F22',
  title: 'Locale-aware sorting',
  description: 'Collation of the locale.',
  expectedBehavior: 'Names sort with Swedish rules.',
  code: "  data: [{ month: 'Öland', sales: 3 }, { month: 'Zeta', sales: 5 }, { month: 'Alfa', sales: 4 }], locale: 'sv-SE', localeSort: 'asc',",
  props: {
    data: [
      { month: 'Öland', sales: 3 },
      { month: 'Zeta', sales: 5 },
      { month: 'Alfa', sales: 4 },
    ],
    locale: 'sv-SE',
    localeSort: 'asc',
  },
});
