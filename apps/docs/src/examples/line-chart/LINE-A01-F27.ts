import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F27',
  title: 'Model snapshot',
  description: 'Read the normalized model as JSON or CSV.',
  expectedBehavior: 'The note shows the CSV of what is drawn.',
  code: '  chart.toCsv()',
  props: {
    setup: (chart, target) => {
      const out = note(target);
      button(target, 'CSV', () => out(chart.toCsv()));
      button(target, 'JSON', () => out(chart.toJSON()));
    },
  },
});
