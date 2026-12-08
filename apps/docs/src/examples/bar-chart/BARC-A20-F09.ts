import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F09',
  title: 'Virtualized categories',
  description: 'Virtualized categories.',
  expectedBehavior: 'Only visible bars exist; scroll with the wheel or slider.',
  code: "  data: many(10000), pipeline: { virtualization: { enabled: true, barBandSize: 40, overscan: 1 } }, onEvent: 'war-virtual-range', buttons: [['Go to C500', (c) => c.scrollToCategory('C500')]],",
  props: {
    data: many(10000),
    pipeline: {
      virtualization: { enabled: true, barBandSize: 40, overscan: 1 },
    },
    onEvent: 'war-virtual-range',
    buttons: [['Go to C500', (c) => c.scrollToCategory('C500')]],
  },
});
