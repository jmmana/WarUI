import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F01',
  title: 'Strictly typed generic data and props',
  description: 'WarBarChartProps infers the datum type from data.',
  expectedBehavior: 'Event payloads expose the datum typed, not unknown.',
  code: '  // const props: WarBarChartProps<{ month: string; q1: number }>',
  props: {
    data: [
      { month: 'Jan', q1: 20, q2: 12 },
      { month: 'Feb', q1: 25, q2: 18 },
    ],
    categoryKey: 'month',
    valueKey: 'q1',
  },
});
