import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F01',
  title: 'Numeric linear axis with automatic domain',
  description: 'The Y axis fits the data.',
  expectedBehavior: 'The domain always covers every finite value.',
  code: '  // no yAxis.min or max',
  props: {
    series: [{ yField: 'net', name: 'Net sales' }],
    setup: (chart, target) => {
      const out = note(target);
      const show = async () => {
        await chart.updateComplete;
        out(`domain ${chart.getAxis('y').getDomain().join(' to ')}`);
      };
      void show();
      button(target, 'Add point', () => {
        chart.data = [
          ...chart.data,
          {
            month: `P${chart.data.length}`,
            net: Math.round(Math.random() * 200000),
          },
        ];
        void show();
      });
      button(target, 'Remove last', () => {
        chart.data = chart.data.slice(0, -1);
        void show();
      });
    },
  },
});
