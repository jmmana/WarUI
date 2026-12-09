import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F14',
  title: 'Controlled selection',
  description: 'The chart only asks; the host decides.',
  expectedBehavior:
    'Clicks emit the keys but nothing changes until the button applies March.',
  code: "  selectionMode: 'single', interaction: { controlledSelection: true }, onEvent: 'war-selection-change', buttons: [['Apply March', (chart) => { chart.selectedKeys = ['Mar|Value']; }]],",
  props: {
    selectionMode: 'single',
    interaction: { controlledSelection: true },
    onEvent: 'war-selection-change',
    buttons: [
      [
        'Apply March',
        (chart) => {
          chart.selectedKeys = ['Mar|Value'];
        },
      ],
    ],
  },
});
