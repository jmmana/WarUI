import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F14',
  title: 'Symmetric log (symlog) scale',
  description: 'Mixed-sign data on a symlog axis with a linear zone of 10.',
  expectedBehavior:
    'Bars grow from zero in both directions and ticks mirror across zero.',
  code: "  valueAxis: { type: 'symlog', symlogConstant: 10 },",
  props: {
    data: [
      { month: 'Jan', sales: 5 },
      { month: 'Feb', sales: -400 },
      { month: 'Mar', sales: 9000 },
      { month: 'Apr', sales: -30 },
    ],
    valueAxis: { type: 'symlog', symlogConstant: 10 },
    grid: true,
  },
});
