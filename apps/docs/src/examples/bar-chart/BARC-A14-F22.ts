import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F22',
  title: 'Interaction transitions',
  description: 'Hover dimming fades independently.',
  expectedBehavior: 'Hover a bar.',
  code: '  hover: { dimOpacity: 0.2 },',
  props: { hover: { dimOpacity: 0.2 } },
});
