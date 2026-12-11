import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F20',
  title: 'Interruption and retargeting',
  description: 'Changing the data mid-animation retargets, queues or snaps.',
  expectedBehavior:
    'Retarget starts from the current frame; snap finishes first; queue waits for the end.',
  code: "  animation: { interrupt: 'retarget', duration: 800 },",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
      { month: 'Apr', sales: 93 },
    ],
    animation: { interrupt: 'retarget', duration: 800 },
    buttons: [
      [
        'Randomize',
        (c: { data: unknown }) =>
          (c.data = ['Jan', 'Feb', 'Mar', 'Apr'].map((month) => ({
            month,
            sales: Math.round(Math.random() * 100),
          }))),
      ],
    ],
  },
});
