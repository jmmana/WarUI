import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F17',
  title: 'Raise on hover and focus',
  description:
    'The hovered or focused series is painted on top in an overlapped chart.',
  expectedBehavior:
    'Leaving the bar restores the configured order and series-raise reports the series.',
  code: "  layout: 'overlapped', raiseOnHover: true,",
  props: {
    layout: 'overlapped',
    raiseOnHover: true,
    series: [
      { key: 'sales', label: 'Sales' },
      { key: 'costs', label: 'Costs' },
    ],
    onEvent: 'war-series-raise',
  },
});
