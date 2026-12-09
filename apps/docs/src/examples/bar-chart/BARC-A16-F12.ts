import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F12',
  title: 'De-emphasis',
  description: 'Fade or desaturate the rest.',
  expectedBehavior: 'The other bars lose saturation.',
  code: "  encoding: { top: { count: 1 }, deemphasize: 'desaturate', legend: true },",
  props: {
    encoding: { top: { count: 1 }, deemphasize: 'desaturate', legend: true },
  },
});
