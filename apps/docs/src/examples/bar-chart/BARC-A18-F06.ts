import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F06',
  title: 'Units',
  description: 'Measured values with units.',
  expectedBehavior: 'Ticks read in kilometres.',
  code: "  numberOptions: { style: 'unit', unit: 'kilometer' }, locale: 'fr-FR', showValues: true,",
  props: {
    numberOptions: { style: 'unit', unit: 'kilometer' },
    locale: 'fr-FR',
    showValues: true,
  },
});
