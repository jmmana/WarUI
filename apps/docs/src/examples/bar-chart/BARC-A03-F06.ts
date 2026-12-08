import { barChartExample, longData } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F06',
  title: 'Long-format data',
  description: 'One record per category and series.',
  expectedBehavior: 'The channel field becomes two series.',
  code: "  data: longData, seriesField: 'channel', valueKey: 'sales', legend: true,",
  props: {
    data: longData,
    seriesField: 'channel',
    valueKey: 'sales',
    legend: true,
  },
});
