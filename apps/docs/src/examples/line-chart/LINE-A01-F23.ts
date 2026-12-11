import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F23',
  title: 'Transform pipeline',
  description: 'Filter, map, cumulative sum, moving average, normalize.',
  expectedBehavior: 'The cumulative sum is drawn instead of the raw values.',
  code: "  dataOptions: { transforms: [{ type: 'cumulative', field: 'net' }] },",
  props: {
    series: [{ yField: 'net' }],
    dataOptions: { transforms: [{ type: 'cumulative', field: 'net' }] },
    setup: (chart, target) => {
      button(target, 'Moving average', () => {
        chart.dataOptions = {
          transforms: [{ type: 'movingAverage', field: 'net', window: 3 }],
        };
      });
    },
  },
});
