import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F02',
  title: 'Fill opacity',
  description:
    'Separate from the stroke opacity. An opacity below 0.2 may miss the 3:1 non-text contrast when the fill alone carries meaning: keep a visible stroke with it.',
  expectedBehavior: 'Buttons change the fill opacity.',
  code: '  area: { opacity: 0.4 },',
  props: {
    defaults: { area: { opacity: 0.2 } },
    series: [{ id: 'net', yField: 'net', name: 'Net', area: { opacity: 0.2 } }],
    setup: (chart, target) => {
      for (const o of [0.1, 0.3, 0.6])
        button(target, 'Opacity ' + o, () =>
          chart.updateSeries('net', { area: { opacity: o } }),
        );
    },
  },
});
