import {
  button,
  lineChartExample,
  monthly,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F14',
  title: 'Add a series at runtime',
  description: 'addSeries or a new series array.',
  expectedBehavior: 'The new series appears without redrawing the others.',
  code: "  chart.addSeries({ yField: 'margin' });",
  props: {
    data: monthly.map((r) => ({ ...r, margin: r.net * 0.3 })),
    series: [{ id: 'net', yField: 'net', name: 'Net' }],
    setup: (chart, target) => {
      button(target, 'Add margin', () => {
        if (!chart.isSeriesVisible('margin'))
          chart.addSeries({ id: 'margin', yField: 'margin', name: 'Margin' });
      });
    },
  },
});
