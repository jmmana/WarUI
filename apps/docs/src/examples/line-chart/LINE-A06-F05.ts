import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';

const SETS: Record<string, number[]> = {
  positive: [940, 975, 990, 1010],
  negative: [-1010, -990, -975, -940],
  mixed: [-60, 20, -15, 45],
};

const rows = (name: string) =>
  SETS[name]!.map((net, i) => ({ month: `Q${i + 1}`, net }));

export default lineChartExample({
  featureId: 'LINE-A06-F05',
  title: 'Include-zero and baseline',
  description:
    'Force the value axis to hold zero, or a baseline of your own; a truncated axis is said as such.',
  expectedBehavior:
    'With include zero off the axis starts near the data; on, it reaches zero.',
  code: `  yAxis: { includeZero: false }`,
  props: {
    data: rows('positive'),
    series: [{ yField: 'net', name: 'Net' }],
    setup: (chart, target) => {
      let includeZero = false;
      let baseline: number | undefined;
      const apply = () => {
        chart.yAxis = {
          includeZero,
          ...(baseline !== undefined && { baseline }),
        };
      };
      toggle(target, 'includeZero', false, (isOn) => {
        includeZero = isOn;
        apply();
      });
      input(target, 'baseline', { type: 'number', step: '100' }, (node) => {
        baseline = node.value === '' ? undefined : Number(node.value);
        apply();
      });
      select(target, 'data', Object.keys(SETS), (name) => {
        chart.data = rows(name);
      });
      apply();
    },
  },
});
