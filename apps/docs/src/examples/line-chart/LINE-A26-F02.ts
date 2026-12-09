import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A26-F02',
  title: 'React adapter component',
  description: 'WarLineChart in React takes the same options as props.',
  expectedBehavior: 'The chart node stays the same across prop changes.',
  code: '  // <WarLineChart data={data} categoryKey="month" />',
  props: {
    setup: (chart, target) => {
      button(target, 'Monotone', () => {
        chart.curve = 'monotoneX';
      });
      button(target, 'Linear', () => {
        chart.curve = 'linear';
      });
    },
  },
});
