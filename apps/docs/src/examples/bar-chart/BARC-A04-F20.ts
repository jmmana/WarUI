import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F20',
  title: 'Multi-level categories',
  description: 'Three levels, each hiding labels that do not fit.',
  expectedBehavior:
    'Countries and areas appear under the cities; narrow groups hide their label.',
  code: "  data: [ { month: 'Lima', sales: 62, country: 'Peru', area: 'Americas' }, { month: 'Cusco', sales: 31, country: 'Peru', area: 'Americas' }, { month: 'Santiago', sales: 54, country: 'Chile', area: 'Americas' }, { month: 'Madrid', sales: 80, country: 'Spain', area: 'Europe' }, { month: 'Sevilla', sales: 47, country: 'Spain', area: 'Europe' }, ], categoryAxis: { levels: [{ field: 'country', minSpan: 60 }, { field: 'area' }] }, resizable: true,",
  props: {
    data: [
      { month: 'Lima', sales: 62, country: 'Peru', area: 'Americas' },
      { month: 'Cusco', sales: 31, country: 'Peru', area: 'Americas' },
      { month: 'Santiago', sales: 54, country: 'Chile', area: 'Americas' },
      { month: 'Madrid', sales: 80, country: 'Spain', area: 'Europe' },
      { month: 'Sevilla', sales: 47, country: 'Spain', area: 'Europe' },
    ],
    categoryAxis: {
      levels: [{ field: 'country', minSpan: 60 }, { field: 'area' }],
    },
    resizable: true,
  },
});
