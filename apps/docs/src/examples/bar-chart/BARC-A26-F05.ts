import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F05',
  title: 'React adapter component',
  description: 'WarBarChart in React forwards props to the element.',
  expectedBehavior: 'Prop changes update in place.',
  code: '  // <WarBarChart data={data} categoryKey="m" />',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
