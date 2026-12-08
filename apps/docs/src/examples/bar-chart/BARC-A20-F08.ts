import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F08',
  title: 'Pixel-aware decimation',
  description: 'Pixel-aware decimation.',
  expectedBehavior:
    '5000 values are reduced to what the width can show, keeping spikes.',
  code: "  data: many(5000), pipeline: { decimation: { enabled: true, minBarWidth: 3 } }, onEvent: 'war-decimate',",
  props: {
    data: many(5000),
    pipeline: { decimation: { enabled: true, minBarWidth: 3 } },
    onEvent: 'war-decimate',
  },
});
