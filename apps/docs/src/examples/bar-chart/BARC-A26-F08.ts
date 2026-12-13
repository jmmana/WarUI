import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F08',
  title: 'Angular standalone component with signals',
  description: 'The Angular component takes signal inputs.',
  expectedBehavior: 'Signal changes update the chart.',
  code: '  // <war-bar-chart-angular [data]="data()" />',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
