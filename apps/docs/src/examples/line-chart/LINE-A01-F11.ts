import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F11',
  title: 'Column objects',
  description: 'Pass { time: [...], cpu: [...] } instead of rows.',
  expectedBehavior: 'Every column except the first becomes a series.',
  code: "  data: { time: ['a', 'b'], cpu: [1, 2], mem: [3, 4] },",
  props: {
    data: {
      time: ['10:00', '10:01', '10:02'],
      cpu: [20, 35, 30],
      mem: [50, 52, 60],
    } as unknown as unknown[],
    series: [],
    setup: (chart, target) => {},
  },
});
