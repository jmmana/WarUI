import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F24',
  title: 'Tooltip API',
  description: 'Open and close the tooltip from code.',
  expectedBehavior: 'The buttons open March or close it; events appear below.',
  code: "  buttons: [['Show March', (chart) => chart.showTooltip('Mar')], ['Hide', (chart) => chart.hideTooltip()]], onEvent: 'war-tooltip-show',",
  props: {
    buttons: [
      ['Show March', (chart) => chart.showTooltip('Mar')],
      ['Hide', (chart) => chart.hideTooltip()],
    ],
    onEvent: 'war-tooltip-show',
  },
});
