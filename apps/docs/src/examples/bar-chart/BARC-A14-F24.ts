import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F24',
  title: 'Streaming sliding-window transitions',
  description: 'Appended data slides in while the oldest bar slides out.',
  expectedBehavior:
    'The window keeps four bars; the one that leaves slides left and fades.',
  code: "  maxItems: 4, animation: { stream: { shift: 'slide' } },",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
      { month: 'Apr', sales: 93 },
    ],
    maxItems: 4,
    animation: { stream: { shift: 'slide' }, duration: 500 },
    buttons: [
      [
        'Append',
        (c: { appendData: (r: object) => void }) =>
          c.appendData({
            month: `M${Math.floor(Math.random() * 900) + 100}`,
            sales: Math.round(Math.random() * 90) + 10,
          }),
      ],
    ],
  },
});
