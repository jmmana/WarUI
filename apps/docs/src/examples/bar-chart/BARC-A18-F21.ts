import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F21',
  title: 'Direction-aware keyboard navigation',
  description:
    'keyboard.arrowMapping makes the arrows follow the screen in rtl.',
  expectedBehavior:
    'Focus a bar: in rtl, ArrowLeft moves to the next category; the focused-index-change event logs each move.',
  code: "  textDirection: 'rtl', keyboard: { arrowMapping: 'visual' }, onEvent: 'war-focused-index-change'",
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 80 },
      { month: 'Mar', sales: 60 },
      { month: 'Apr', sales: 30 },
    ],
    textDirection: 'rtl',
    keyboard: { arrowMapping: 'visual' },
    onEvent: 'war-focused-index-change',
  },
});
