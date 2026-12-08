import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F23',
  title: 'Highlight from code',
  description: 'Light bars without hovering them.',
  expectedBehavior:
    'The buttons highlight February or clear it; nothing is selected.',
  code: "  buttons: [['Highlight Feb', (chart) => chart.highlight('Feb')], ['Clear', (chart) => chart.clearHighlight()]],",
  props: {
    buttons: [
      ['Highlight Feb', (chart) => chart.highlight('Feb')],
      ['Clear', (chart) => chart.clearHighlight()],
    ],
  },
});
