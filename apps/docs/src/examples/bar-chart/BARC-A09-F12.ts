import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F12',
  title: 'HTML template',
  description: 'Placeholders fill an HTML template; scripts are removed.',
  expectedBehavior:
    'The tooltip shows the category in bold and the value below.',
  code: "  tooltipOptions: { template: '<strong>{category}</strong><br><em>{series}</em>: {value} units' },",
  props: {
    tooltipOptions: {
      template:
        '<strong>{category}</strong><br><em>{series}</em>: {value} units',
    },
  },
});
