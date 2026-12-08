import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F13',
  title: 'Rendered content',
  description: 'A function returns the content.',
  expectedBehavior: 'The tooltip compares the value with the target of 60.',
  code: "  tooltipOptions: { render: ({ category, value }) => `${category}: ${value >= 60 ? 'above' : 'below'} target` },",
  props: {
    tooltipOptions: {
      render: ({ category, value }) =>
        `${category}: ${value >= 60 ? 'above' : 'below'} target`,
    },
  },
});
