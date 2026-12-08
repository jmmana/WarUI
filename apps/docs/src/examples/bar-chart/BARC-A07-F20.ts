import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F20',
  title: 'Per-series and per-point labels',
  description: 'Options merge from chart to series to datum.',
  expectedBehavior: 'Costs show percentages, and February has no sales label.',
  code: "  data: [{ month: 'Jan', sales: 42, costs: 24 }, { month: 'Feb', sales: 78, costs: 31, dataLabels: { enabled: false } }, { month: 'Mar', sales: 61, costs: 48 }], series: [{ key: 'sales' }, { key: 'costs', dataLabels: { valueType: 'percent' } }], dataLabels: {},",
  props: {
    data: [
      { month: 'Jan', sales: 42, costs: 24 },
      { month: 'Feb', sales: 78, costs: 31, dataLabels: { enabled: false } },
      { month: 'Mar', sales: 61, costs: 48 },
    ],
    series: [
      { key: 'sales' },
      { key: 'costs', dataLabels: { valueType: 'percent' } },
    ],
    dataLabels: {},
  },
});
