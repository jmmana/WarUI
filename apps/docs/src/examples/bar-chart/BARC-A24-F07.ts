import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F07',
  title: 'Unified Legend Across Series Types',
  description: 'One legend for bars and overlays.',
  expectedBehavior: 'Clicking any entry toggles it, grouped by axis.',
  code: "  series: [{ key: 'sales', label: 'Sales', legendGroup: 'Left axis' }], legend: true,\n  combo: { series: [{ type: 'line', key: 'costs', label: 'Costs', axis: 'secondary', legendGroup: 'Right axis' }] },",
  props: {
    series: [{ key: 'sales', label: 'Sales', legendGroup: 'Left axis' }],
    legend: true,
    combo: {
      series: [
        {
          type: 'line',
          key: 'costs',
          label: 'Costs',
          axis: 'secondary',
          legendGroup: 'Right axis',
        },
      ],
    },
  },
});
