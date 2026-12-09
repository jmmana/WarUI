import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F07',
  title: 'Per-series editability',
  description: 'Per-series editability.',
  expectedBehavior: 'Only costs can be edited, and not in January.',
  code: "  editing: { enabled: true, editable: (datum) => datum.month !== 'Jan' }, series: [{ key: 'sales', label: 'Sales', editable: false }, { key: 'costs', label: 'Costs' }], legend: true,",
  props: {
    editing: { enabled: true, editable: (datum) => datum.month !== 'Jan' },
    series: [
      { key: 'sales', label: 'Sales', editable: false },
      { key: 'costs', label: 'Costs' },
    ],
    legend: true,
  },
});
