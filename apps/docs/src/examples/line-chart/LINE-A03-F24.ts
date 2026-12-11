import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F24',
  title: 'State styles',
  description: 'Emphasised and dimmed styles.',
  expectedBehavior:
    'Hovering the legend thickens one line and fades the other.',
  code: '  stroke: { states: { emphasized: { width: 5 }, dimmed: { opacity: 0.2 } } },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 2,
          states: { emphasized: { width: 5 }, dimmed: { opacity: 0.2 } },
        },
      },
      {
        yField: 'cost',
        name: 'Cost',
        stroke: {
          width: 2,
          states: { emphasized: { width: 5 }, dimmed: { opacity: 0.2 } },
        },
      },
    ],
    setup: (chart, target) => {},
  },
});
