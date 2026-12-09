import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F17',
  title: 'Color-independent mode',
  description: 'Every class gets its own pattern.',
  expectedBehavior: 'Classes differ even in greyscale.',
  code: '  encoding: { threshold: { value: 60 }, patterns: true, legend: true },',
  props: {
    encoding: { threshold: { value: 60 }, patterns: true, legend: true },
  },
});
