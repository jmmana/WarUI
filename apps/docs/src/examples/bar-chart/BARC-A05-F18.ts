import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F18',
  title: 'Multiple value axes with offset stacking',
  description:
    'Three axes: revenue on the left, units and margin on the right, laid out outward.',
  expectedBehavior:
    'Axes on the same side never overlap; a hidden axis still scales its series.',
  code: "  valueAxes: [{ id: 'units', position: 'end' }, { id: 'margin', position: 'end', gap: 12, numberFormat: 'percent' }],",
  props: {
    data: [
      { month: 'Jan', revenue: 120000, units: 40, margin: 0.31 },
      { month: 'Feb', revenue: 90000, units: 85, margin: 0.22 },
      { month: 'Mar', revenue: 150000, units: 60, margin: 0.4 },
      { month: 'Apr', revenue: 130000, units: 72, margin: 0.35 },
    ],
    series: [
      { key: 'margin', label: 'Margin', valueAxisId: 'margin' },
      { key: 'revenue', label: 'Revenue' },
      { key: 'units', label: 'Units', valueAxisId: 'units' },
    ],
    currency: 'USD',
    numberFormat: 'compact',
    valueAxes: [
      { id: 'units', position: 'end' },
      { id: 'margin', position: 'end', gap: 12, numberFormat: 'percent' },
    ],
  },
});
