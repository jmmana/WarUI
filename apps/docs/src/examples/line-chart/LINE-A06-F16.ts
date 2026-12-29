import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select } from '../../lib/line-chart-controls.js';

export default lineChartExample({
  featureId: 'LINE-A06-F16',
  title: 'Axis position and orientation',
  description:
    "Put each axis on either side and move it outward. 'start' and 'end' follow the direction; orientation 'horizontal' runs the categories down the side.",
  expectedBehavior:
    'The axes change sides, their labels stay outside the plot and nothing is cut.',
  code: `  yAxis: { position: 'start', offset: 0 }, xAxis: { position: 'bottom' }`,
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    setup: (chart, target) => {
      let x: 'bottom' | 'top' = 'bottom';
      let y: 'left' | 'right' | 'start' = 'start';
      let offset = 0;
      const apply = () => {
        chart.xAxis = { position: x };
        chart.yAxis = { position: y, offset };
      };
      select(target, 'X position', ['bottom', 'top'], (value) => {
        x = value as typeof x;
        apply();
      });
      select(target, 'Y position', ['start', 'left', 'right'], (value) => {
        y = value as typeof y;
        apply();
      });
      select(target, 'orientation', ['vertical', 'horizontal'], (value) => {
        chart.orientation = value === 'horizontal' ? 'horizontal' : 'vertical';
      });
      select(target, 'direction', ['ltr', 'rtl'], (value) => {
        chart.dir = value;
        // The axis sides follow the direction from the next draw.
        apply();
      });
      input(
        target,
        'offset',
        { type: 'range', min: '0', max: '40', step: '5', value: '0' },
        (node) => {
          offset = Number(node.value);
          apply();
        },
      );
      apply();
    },
  },
});
