import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F25',
  title: 'Forced colours',
  description: 'Lines adapt to Windows high contrast mode.',
  expectedBehavior:
    'In forced-colors mode lines use the system text colour and alternate dashes.',
  code: '  // no configuration needed',
  props: {
    setup: (chart, target) => {},
  },
});
