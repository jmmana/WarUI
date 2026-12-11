import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F20',
  title: 'Aligned ticks and grid across axes',
  description: 'The secondary axis ticks line up with the primary grid lines.',
  expectedBehavior:
    'Equal tick counts and identical tick positions; only the primary draws grid lines.',
  code: "  alignTicks: true, valueAxes: [{ id: 'units' }], grid: true,",
  props: {
    data: [
      { month: 'Jan', revenue: 120000, units: 40 },
      { month: 'Feb', revenue: 90000, units: 85 },
      { month: 'Mar', revenue: 150000, units: 60 },
      { month: 'Apr', revenue: 130000, units: 72 },
    ],
    series: [
      { key: 'revenue', label: 'Revenue' },
      { key: 'units', label: 'Units', valueAxisId: 'units' },
    ],
    currency: 'USD',
    numberFormat: 'compact',
    valueAxes: [{ id: 'units', position: 'end' }],
    alignTicks: true,
    grid: true,
  },
});
