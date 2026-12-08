import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F10',
  title: 'Width-aware numbers',
  description: 'Compact numbers when narrow.',
  expectedBehavior: 'Drag under 420px: 12,000 becomes 12K.',
  code: "  resizable: true, compactBelow: 420, showValues: true, data: [{ month: 'Jan', sales: 12000 }, { month: 'Feb', sales: 18000 }],",
  props: {
    resizable: true,
    compactBelow: 420,
    showValues: true,
    data: [
      { month: 'Jan', sales: 12000 },
      { month: 'Feb', sales: 18000 },
    ],
  },
});
