import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F24',
  title: 'State styles',
  description: 'Emphasised and dimmed styles.',
  expectedBehavior:
    'Hovering the legend or using the buttons thickens one line and fades the other.',
  code: '  stroke: { states: { emphasized: { width: 5 }, dimmed: { opacity: 0.2 } } },',
  props: {
    series: [
      {
        id: 'net',
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 2,
          states: { emphasized: { width: 5 }, dimmed: { opacity: 0.2 } },
        },
      },
      {
        id: 'cost',
        yField: 'cost',
        name: 'Cost',
        stroke: {
          width: 2,
          states: { emphasized: { width: 5 }, dimmed: { opacity: 0.2 } },
        },
      },
    ],
    setup: (chart, target) => {
      button(target, 'Emphasise net', () =>
        chart.setSeriesState('net', 'emphasis'),
      );
      button(target, 'Dim cost', () => chart.setSeriesState('cost', 'dimmed'));
      button(target, 'Reset', () => {
        chart.setSeriesState('net', 'normal');
        chart.setSeriesState('cost', 'normal');
      });
    },
  },
});
