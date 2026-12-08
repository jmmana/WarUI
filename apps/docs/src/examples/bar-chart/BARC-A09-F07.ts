import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F07',
  title: 'Tooltip delays',
  description: 'Show and hide delays with a fade.',
  expectedBehavior: 'The tooltip waits 300ms to appear and 500ms to leave.',
  code: "  tooltipOptions: { showDelay: 300, hideDelay: 500, transition: 'fade' },",
  props: {
    tooltipOptions: { showDelay: 300, hideDelay: 500, transition: 'fade' },
  },
});
