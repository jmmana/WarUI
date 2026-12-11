import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F17',
  title: 'Secondary value axis',
  description:
    'Revenue on the left axis and units on the right axis, each fitted to its own series.',
  expectedBehavior:
    'Each axis computes its domain only from its bound series; the tooltip uses the axis format.',
  code: "  series: [{ key: 'revenue' }, { key: 'units', valueAxisId: 'units' }], valueAxes: [{ id: 'units', position: 'end', title: 'Units', colorMatch: true }],",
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
    valueAxes: [
      {
        id: 'units',
        position: 'end',
        title: 'Units',
        colorMatch: true,
        numberFormat: 'decimal',
      },
    ],
  },
});
