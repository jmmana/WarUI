import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F21',
  title: 'Collapsible groups',
  description: 'A group folds into one summed bar.',
  expectedBehavior:
    'Click a country: its cities become one bar with the total; click again to open it.',
  code: "  data: [ { month: 'Lima', sales: 62, country: 'Peru', area: 'Americas' }, { month: 'Cusco', sales: 31, country: 'Peru', area: 'Americas' }, { month: 'Santiago', sales: 54, country: 'Chile', area: 'Americas' }, { month: 'Madrid', sales: 80, country: 'Spain', area: 'Europe' }, { month: 'Sevilla', sales: 47, country: 'Spain', area: 'Europe' }, ], categoryAxis: { levels: [{ field: 'country', collapsible: true }] }, onEvent: 'war-group-toggle',",
  props: {
    data: [
      { month: 'Lima', sales: 62, country: 'Peru', area: 'Americas' },
      { month: 'Cusco', sales: 31, country: 'Peru', area: 'Americas' },
      { month: 'Santiago', sales: 54, country: 'Chile', area: 'Americas' },
      { month: 'Madrid', sales: 80, country: 'Spain', area: 'Europe' },
      { month: 'Sevilla', sales: 47, country: 'Spain', area: 'Europe' },
    ],
    categoryAxis: { levels: [{ field: 'country', collapsible: true }] },
    onEvent: 'war-group-toggle',
  },
});
