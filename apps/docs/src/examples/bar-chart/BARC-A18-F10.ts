import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F10',
  title: 'Numbering systems',
  description: 'Locale digits.',
  expectedBehavior: 'Ticks and labels use Thai digits.',
  code: "  numberingSystem: 'thai', showValues: true,",
  props: { numberingSystem: 'thai', showValues: true },
});
