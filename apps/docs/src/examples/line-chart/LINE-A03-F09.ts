import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F09',
  title: 'Step middle',
  description: 'Transition halfway between points.',
  expectedBehavior: 'Steps are centred between categories.',
  code: "  curve: 'stepMiddle',",
  props: {
    curve: 'stepMiddle',
    setup: (chart, target) => {},
  },
});
