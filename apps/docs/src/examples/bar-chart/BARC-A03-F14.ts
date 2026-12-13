import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F14',
  title: 'Streaming append with a sliding window',
  description: 'maxItems keeps only the newest records when data is appended.',
  expectedBehavior:
    'Appended bars enter on the right and the oldest leave once three are shown.',
  code: '  data: months, maxItems: 3, // then chart.appendData({ month: "May", sales: 50 })',
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
    ],
    maxItems: 3,
    buttons: [
      [
        'Append',
        (chart: { appendData: (r: object) => void }) =>
          chart.appendData({
            month: `M${Math.floor(Math.random() * 900) + 100}`,
            sales: Math.round(Math.random() * 90) + 10,
          }),
      ],
    ],
  },
});
