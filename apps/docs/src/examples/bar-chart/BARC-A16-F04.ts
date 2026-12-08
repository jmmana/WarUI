import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F04',
  title: 'Theme token colors',
  description: 'Colors can name theme tokens.',
  expectedBehavior: 'Switch the theme: the colors follow it.',
  code: "  encoding: { threshold: { value: 60, above: 'token:info', below: 'token:secondary' }, legend: true },",
  props: {
    encoding: {
      threshold: { value: 60, above: 'token:info', below: 'token:secondary' },
      legend: true,
    },
  },
});
