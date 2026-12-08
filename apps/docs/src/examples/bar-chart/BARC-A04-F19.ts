import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F19',
  title: 'Two-level categories',
  description: 'Cities are grouped under their country.',
  expectedBehavior:
    'Each country name is centred under its cities, with separators.',
  code: "  data: [ { month: 'Lima', sales: 62, country: 'Peru', area: 'Americas' }, { month: 'Cusco', sales: 31, country: 'Peru', area: 'Americas' }, { month: 'Santiago', sales: 54, country: 'Chile', area: 'Americas' }, { month: 'Madrid', sales: 80, country: 'Spain', area: 'Europe' }, { month: 'Sevilla', sales: 47, country: 'Spain', area: 'Europe' }, ], categoryAxis: { levels: [{ field: 'country' }] },",
  props: {
    data: [
      { month: 'Lima', sales: 62, country: 'Peru', area: 'Americas' },
      { month: 'Cusco', sales: 31, country: 'Peru', area: 'Americas' },
      { month: 'Santiago', sales: 54, country: 'Chile', area: 'Americas' },
      { month: 'Madrid', sales: 80, country: 'Spain', area: 'Europe' },
      { month: 'Sevilla', sales: 47, country: 'Spain', area: 'Europe' },
    ],
    categoryAxis: { levels: [{ field: 'country' }] },
  },
});
