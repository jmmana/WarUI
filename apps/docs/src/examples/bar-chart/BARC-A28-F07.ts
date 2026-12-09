import {
  barChartExample,
  note,
  button,
  serializeBarChart,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F07',
  title: 'Snapshot serializer and DOM normalizer',
  description: '`serializeBarChart` writes bars as rounded text.',
  expectedBehavior: 'One line per bar with its name and geometry.',
  code: "  width: 480,\n  setup: (chart, target) => { const log = note(target); button(target, 'Serialize', () => log(serializeBarChart(chart))); },",
  props: {
    width: 480,
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Serialize', () => log(serializeBarChart(chart)));
    },
  },
});
