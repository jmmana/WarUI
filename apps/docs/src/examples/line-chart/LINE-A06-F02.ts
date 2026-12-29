import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, toggle } from '../../lib/line-chart-controls.js';

export default lineChartExample({
  featureId: 'LINE-A06-F02',
  title: 'Nice bounds',
  description:
    'Round steps that stay apart. tickCount is a target; tickInterval and tickValues override it.',
  expectedBehavior:
    'With nice on the ends are round; ticks never come closer than minTickSpacing.',
  code: `  yAxis: { nice: true, tickCount: 5, minTickSpacing: 32 }`,
  props: {
    data: [13, 240, 480, 720, 983].map((net, i) => ({ month: `P${i}`, net })),
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { tickCount: 5, minTickSpacing: 32 },
    setup: (chart, target) => {
      let nice = true;
      let tickCount = 5;
      let step = 0;
      let values: number[] = [];
      const apply = () => {
        chart.yAxis = {
          nice,
          tickCount,
          minTickSpacing: 32,
          ...(step > 0 && { tickInterval: step }),
          ...(values.length && { tickValues: values }),
        };
      };
      toggle(target, 'nice', true, (isOn) => {
        nice = isOn;
        apply();
      });
      input(
        target,
        'tickCount',
        { type: 'range', min: '2', max: '15', value: '5' },
        (node) => {
          tickCount = Number(node.value);
          apply();
        },
      );
      input(target, 'tickInterval', { type: 'number', min: '0' }, (node) => {
        step = Number(node.value);
        apply();
      });
      input(target, 'tickValues', { type: 'text' }, (node) => {
        values = node.value.split(',').map(Number).filter(Boolean);
        apply();
      });
      input(
        target,
        'height',
        { type: 'range', min: '140', max: '480', step: '20', value: '300' },
        (node) => {
          chart.height = Number(node.value);
        },
      );
    },
  },
});
