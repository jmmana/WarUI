import { lineChartExample } from '../../lib/line-chart-example.js';
import { select, toggle } from '../../lib/line-chart-controls.js';

const ranking = Array.from({ length: 8 }, (_, i) => ({
  month: `W${i + 1}`,
  day: `2024-03-${String(4 + i * 3).padStart(2, '0')}`,
  net: [20, 14, 15, 9, 7, 8, 3, 1][i],
}));

export default lineChartExample({
  featureId: 'LINE-A06-F17',
  title: 'Axis inversion',
  description:
    'Either axis can run the other way, on linear, log, time and category axes.',
  expectedBehavior:
    'Reversing flips the drawing and the ticks; the arrows still follow the data.',
  code: `  yAxis: { reverse: true }, xAxis: { reverse: true }`,
  props: {
    data: ranking,
    series: [{ yField: 'net', name: 'Rank' }],
    setup: (chart, target) => {
      let yReverse = false;
      let xReverse = false;
      let kind = 'linear';
      const apply = () => {
        chart.xField = kind === 'time' ? 'day' : undefined;
        chart.yAxis = {
          reverse: yReverse,
          ...(kind === 'log' && { type: 'log' as const }),
        };
        chart.xAxis = {
          reverse: xReverse,
          ...(kind === 'time' && { type: 'time' as const }),
          ...(kind === 'category' && { type: 'category' as const }),
        };
      };
      toggle(target, 'reverse Y', false, (isOn) => {
        yReverse = isOn;
        apply();
      });
      toggle(target, 'reverse X', false, (isOn) => {
        xReverse = isOn;
        apply();
      });
      select(
        target,
        'axis type',
        ['linear', 'log', 'time', 'category'],
        (value) => {
          kind = value;
          apply();
        },
      );
    },
  },
});
