import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F15',
  title: 'Formula-Injection-Safe CSV Export',
  description: 'CSV cells that start like a formula are escaped.',
  expectedBehavior: 'The category is written with a leading apostrophe.',
  code: "  data: [{ month: '=HYPERLINK(\"http://example.com\")', sales: 40 }, { month: '@SUM(A1)', sales: 12 }],\n  setup: (chart, target) => { const log = note(target); button(target, 'Show CSV', () => log(chart.toCSV())); },",
  props: {
    data: [
      { month: '=HYPERLINK("http://example.com")', sales: 40 },
      { month: '@SUM(A1)', sales: 12 },
    ],
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Show CSV', () => log(chart.toCSV()));
    },
  },
});
