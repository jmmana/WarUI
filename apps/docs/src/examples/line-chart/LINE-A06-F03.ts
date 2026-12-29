import { button, lineChartExample } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';

export default lineChartExample({
  featureId: 'LINE-A06-F03',
  title: 'Explicit bounds and overflow',
  description:
    'Pin either end of the axis, and choose what happens to data beyond it: clip hides it, clamp draws it on the bound with a mark, expand (softMin and softMax) lets the axis grow.',
  expectedBehavior:
    'Months above the maximum sit on it with a mark; hard bounds never move.',
  code: `  yAxis: { min: 0, max: 100000, overflow: 'clamp' }`,
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    setup: (chart, target) => {
      let min = 0;
      let max = 100000;
      let mode = 'clamp';
      let isSoft = false;
      const apply = () => {
        chart.yAxis =
          isSoft || mode === 'expand'
            ? { softMin: min, softMax: max }
            : { min, max, overflow: mode as 'clamp' | 'clip' };
      };
      const bound = (text: string, start: number, set: (v: number) => void) =>
        input(
          target,
          text,
          { type: 'number', value: String(start), step: '10000' },
          (node) => {
            set(Number(node.value));
            apply();
          },
        );
      bound('min', min, (value) => (min = value));
      bound('max', max, (value) => (max = value));
      select(target, 'overflow', ['clamp', 'clip', 'expand'], (value) => {
        mode = value;
        apply();
      });
      toggle(target, 'soft bounds', false, (isOn) => {
        isSoft = isOn;
        apply();
      });
      button(target, 'Inject spike', () => {
        chart.data = [...chart.data, { month: 'Spike', net: 180000 }];
      });
      apply();
    },
  },
});
