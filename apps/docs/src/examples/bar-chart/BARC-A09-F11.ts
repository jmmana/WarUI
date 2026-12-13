import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F11',
  title: 'Portal and container rendering',
  description:
    'The tooltip is rendered in the page body so a clipped container cannot cut it off.',
  expectedBehavior:
    'The tooltip sits above surrounding content with the configured zIndex and class.',
  code: "  tooltipOptions: { appendTo: 'body', zIndex: 2000, className: 'my-tip' },",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
    ],
    tooltipOptions: { appendTo: 'body', zIndex: 2000, className: 'my-tip' },
  },
});
