import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F09',
  title: 'Rotated tick labels',
  description: 'Long category labels lean left.',
  expectedBehavior:
    'The end of each label sits at its tick and the margin grows.',
  code: '  xAxis: { labels: { rotation: -45 } },',
  props: {
    xAxis: { labels: { rotation: -45 } },
    setup: (chart, target) => {
      for (const r of [0, -45, -90, 45])
        button(target, `${r} deg`, () => {
          chart.xAxis = { labels: { rotation: r } };
        });
    },
  },
});
