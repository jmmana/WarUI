import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F16',
  title: 'Configurable series z-order',
  description:
    'Overlapped bars with Costs given a higher zIndex paint on top of Sales.',
  expectedBehavior:
    'A higher zIndex paints later; equal values keep declaration order.',
  code: "  layout: 'overlapped', series: [{ key: 'sales', zIndex: 0 }, { key: 'costs', zIndex: 1 }],",
  props: {
    layout: 'overlapped',
    series: [
      { key: 'sales', label: 'Sales', zIndex: 0 },
      { key: 'costs', label: 'Costs', zIndex: 1 },
    ],
  },
});
