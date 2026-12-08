import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F08',
  title: 'Follow the pointer',
  description: 'The tooltip moves with the mouse.',
  expectedBehavior: 'Move over a bar: the tooltip stays beside the pointer.',
  code: "  tooltipOptions: { position: 'pointer', offset: 14 },",
  props: {
    tooltipOptions: { position: 'pointer', offset: 14 },
  },
});
