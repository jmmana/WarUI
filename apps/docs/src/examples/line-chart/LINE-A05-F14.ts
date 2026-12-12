import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F14',
  title: 'Selection API',
  description: 'Select, deselect and clear from code.',
  expectedBehavior: 'Buttons change the selection.',
  code: "  chart.selectPoint('net', 2); chart.clearSelection();",
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    markers: { size: 8, selection: 'multiple' },
    setup: (chart, target) => {
      button(target, 'Select Mar', () => chart.selectPoint('net', 2));
      button(target, 'Clear', () => chart.clearSelection());
    },
  },
});
