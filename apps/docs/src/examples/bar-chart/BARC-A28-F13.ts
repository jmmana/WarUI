import {
  barChartExample,
  months,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F13',
  title: 'Dev-mode data validation warnings',
  description: 'Bad values raise warnings with their place.',
  expectedBehavior: 'The event lists each invalid value.',
  code: "  data: months, onEvent: 'war-data-warning',\n  setup: (chart, target) => button(target, 'Inject a bad value', () => (chart.data = [...months, { month: 'May', sales: 'n/a' }])),",
  props: {
    data: months,
    onEvent: 'war-data-warning',
    setup: (chart, target) =>
      button(
        target,
        'Inject a bad value',
        () => (chart.data = [...months, { month: 'May', sales: 'n/a' }]),
      ),
  },
});
