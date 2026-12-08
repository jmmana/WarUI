import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F02',
  title: 'Click tooltip',
  description: 'Open on click, close on the background.',
  expectedBehavior: 'The tooltip stays until you click elsewhere.',
  code: "  tooltipOptions: { trigger: 'click' },",
  props: { tooltipOptions: { trigger: 'click' } },
});
