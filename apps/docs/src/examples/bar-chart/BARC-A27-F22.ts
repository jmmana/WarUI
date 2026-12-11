import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F22',
  title: 'Custom interaction modes',
  description:
    'registerInteractionMode(name, fn) adds modes for hover, tooltip and selection.',
  expectedBehavior:
    'Hover and tooltip follow the chosen mode for both pointer and keyboard.',
  code: "  WarBarChart.registerInteractionMode('sample', (ctx) => ...), interaction: { mode: { hover: 'category', tooltip: 'sample' } }",
  props: {
    data: [
      { month: 'Jan', sales: 40, costs: 20 },
      { month: 'Feb', sales: 80, costs: 30 },
      { month: 'Mar', sales: 60, costs: 50 },
    ],
    series: [
      { key: 'sales', label: 'Sales' },
      { key: 'costs', label: 'Costs' },
    ],
    interaction: {
      mode: { hover: 'category', tooltip: 'nearest', selection: 'category' },
      intersect: false,
    },
    selectionMode: 'multiple',
  },
});
