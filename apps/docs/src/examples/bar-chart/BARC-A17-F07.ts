import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F07',
  title: 'Bar descriptions',
  description: 'Custom accessible names.',
  expectedBehavior: 'A screen reader hears the sentence.',
  code: '  barLabelFormatter: (b: { category: string; value: number }) => `${b.category}: ${b.value} thousand dollars`,',
  props: {
    barLabelFormatter: (b: { category: string; value: number }) =>
      `${b.category}: ${b.value} thousand dollars`,
  },
});
