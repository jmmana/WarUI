import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F20',
  title: 'Touch-friendly behaviour',
  description:
    'Long press shows the tooltip, a drag scrolls the page and thin bars get a larger touch target.',
  expectedBehavior:
    'Hold a bar to see the tooltip; scrolling does not trigger it.',
  code: "  tooltipOptions: { touch: { mode: 'longPress', longPressMs: 350, minHitSize: 44 } },",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
    ],
    tooltipOptions: {
      touch: { mode: 'longPress', longPressMs: 350, minHitSize: 44 },
    },
  },
});
