import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F05',
  title: 'Stroke styling',
  description: 'Width, dash, cap and opacity per series.',
  expectedBehavior: 'Cost is dashed, round capped and thicker.',
  code: "  series: [{ yField: 'cost', stroke: { width: 4, dash: 'dashed', cap: 'round', opacity: 0.7 } }],",
  props: {
    series: [
      { yField: 'net', name: 'Net' },
      {
        yField: 'cost',
        name: 'Cost',
        stroke: { width: 4, dash: 'dashed', cap: 'round', opacity: 0.7 },
      },
    ],
    setup: (chart, target) => {},
  },
});
