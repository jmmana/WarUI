import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A26-F06',
  title: 'Web component war-line-chart',
  description: 'Use the element in plain HTML.',
  expectedBehavior: 'Attributes and properties both change the chart.',
  code: '  // <war-line-chart category-key="month"></war-line-chart>',
  props: {
    setup: (chart, target) => {
      button(target, 'Set series by attribute', () =>
        chart.setAttribute(
          'series',
          JSON.stringify([{ yField: 'net', name: 'Attribute' }]),
        ),
      );
      button(target, 'Set series by property', () => {
        chart.series = twoMeasures;
      });
    },
  },
});
