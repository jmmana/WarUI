import { barChartExample, note } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F18',
  title: 'Initial Size Hint and Layout Shift Prevention',
  description: 'Reserve the space and give a size hint before measuring.',
  expectedBehavior: 'The text below does not move when the chart appears.',
  code: "  responsive: { initialSize: { width: 640 } }, height: 280,\n  setup: (chart, target) => {\n    chart.style.display = 'block';\n    chart.style.minHeight = '280px';\n    note(target, 'This line stays where it is.');\n  },",
  props: {
    responsive: { initialSize: { width: 640 } },
    height: 280,
    setup: (chart, target) => {
      chart.style.display = 'block';
      chart.style.minHeight = '280px';
      note(target, 'This line stays where it is.');
    },
  },
});
