import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F05',
  title: 'Breakpoint orientation',
  description: 'Horizontal when narrow.',
  expectedBehavior: 'Drag the box under 420px to turn the bars.',
  code: "  resizable: true, breakpoints: [{ maxWidth: 420, orientation: 'horizontal' }],",
  props: {
    resizable: true,
    breakpoints: [{ maxWidth: 420, orientation: 'horizontal' }],
  },
});
