import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F17',
  title: 'Custom tick labels',
  description: 'A function draws each label.',
  expectedBehavior:
    'Labels get a position number; the hovered one gets an arrow.',
  code: "  categoryAxis: { render: ({ text, index, active }) => `${active ? '▲ ' : ''}${index + 1}. ${text}` },",
  props: {
    categoryAxis: {
      render: ({ text, index, active }) =>
        `${active ? '▲ ' : ''}${index + 1}. ${text}`,
    },
  },
});
