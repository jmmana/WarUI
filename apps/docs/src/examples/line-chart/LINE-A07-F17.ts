import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F17',
  title: 'Alternating stripes',
  description: 'Bands between the ticks.',
  expectedBehavior: 'Two colours take turns behind the grid.',
  code: `  yAxis: { stripes: { colors: ['var(--war-color-primary)', 'none'], opacity: 0.1 } }`,
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: {
      stripes: { colors: ['var(--war-color-primary)', 'none'], opacity: 0.1 },
    },
  },
});
