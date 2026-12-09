import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F11',
  title: 'Translatable strings',
  description: 'Replace any built-in text.',
  expectedBehavior: 'The zoom buttons carry the custom titles.',
  code: "  zoom: { enabled: true, buttons: true }, messages: { showTable: 'Open the numbers', hideTable: 'Close the numbers' }, tableToggle: true,",
  props: {
    zoom: { enabled: true, buttons: true },
    messages: { showTable: 'Open the numbers', hideTable: 'Close the numbers' },
    tableToggle: true,
  },
});
