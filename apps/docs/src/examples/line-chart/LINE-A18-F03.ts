import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A18-F03',
  title: 'Automatic resize observation',
  description: 'Size changes are observed and reported.',
  expectedBehavior: 'Resize the box: an event lists the old and new size.',
  code: '  autoResize: true,',
  props: {
    width: 'auto',
    height: '100%',
    frame: true,
    setup: (chart, target) => {
      const out = note(target, 'Resize the box');
      chart.addEventListener('war-resize', (e) => {
        const d = (e as CustomEvent).detail;
        out(
          `${d.oldSize.width}x${d.oldSize.height} -> ${d.size.width}x${d.size.height}`,
        );
      });
      button(target, 'Stop observing', () => {
        chart.autoResize = false;
      });
      button(target, 'Observe', () => {
        chart.autoResize = true;
      });
    },
  },
});
