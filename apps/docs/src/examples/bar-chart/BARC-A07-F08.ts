import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F08',
  title: 'Template labels',
  description: 'Return several lines.',
  expectedBehavior: 'Each label shows month and value.',
  code: "  dataLabels: { position: 'inside-end', template: ({ category, value }: { category: string; value: number }) => [category, `${value}k`] },",
  props: {
    dataLabels: {
      position: 'inside-end',
      template: ({ category, value }: { category: string; value: number }) => [
        category,
        `${value}k`,
      ],
    },
  },
});
