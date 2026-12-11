import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F03',
  title: 'Series with their own data',
  description: 'A series may bring its own array.',
  expectedBehavior: 'The forecast adds a category the other series lacks.',
  code: "  series: [{ yField: 'net' }, { id: 'forecast', yField: 'v', data: [...] }],",
  props: {
    series: [
      { yField: 'net', name: 'Net' },
      {
        id: 'forecast',
        yField: 'v',
        name: 'Forecast',
        data: [
          { month: 'Dec', v: 130000 },
          { month: 'Jan+', v: 140000 },
        ],
      },
    ],
    setup: (chart, target) => {},
  },
});
