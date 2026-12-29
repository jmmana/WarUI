import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';

export default lineChartExample({
  featureId: 'LINE-A06-F04',
  title: 'Domain padding',
  description: 'Extra room at each end, in data shares or in pixels.',
  expectedBehavior:
    'End padding lifts the top of the domain; pixel padding keeps its size when the chart is resized.',
  code: `  yAxis: { padding: { end: 24, unit: 'pixel' }, nice: false }`,
  props: {
    series: [{ yField: 'net', name: 'Net', markers: { visible: true } }],
    yAxis: { nice: false },
    setup: (chart, target) => {
      let unit: 'ratio' | 'pixel' = 'ratio';
      let start = 0;
      let end = 0;
      let nice = false;
      const apply = () => {
        const share = unit === 'ratio' ? 0.01 : 1;
        chart.yAxis = {
          nice,
          padding: { start: start * share, end: end * share, unit },
        };
      };
      select(target, 'unit', ['ratio', 'pixel'], (value) => {
        unit = value as typeof unit;
        apply();
      });
      const range = { type: 'range', min: '0', max: '60', value: '0' };
      input(target, 'start padding', range, (node) => {
        start = Number(node.value);
        apply();
      });
      input(target, 'end padding', range, (node) => {
        end = Number(node.value);
        apply();
      });
      toggle(target, 'nice', false, (isOn) => {
        nice = isOn;
        apply();
      });
      input(
        target,
        'marker size',
        { type: 'range', min: '2', max: '16', value: '4' },
        (node) => {
          const size = Number(node.value);
          chart.series = [
            { yField: 'net', name: 'Net', markers: { visible: true, size } },
          ];
        },
      );
    },
  },
});
