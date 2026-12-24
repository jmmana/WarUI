import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A10-F04',
  title: 'Box zoom',
  description:
    'Shift and drag draws a band to zoom to; a plain drag pans. Escape drops the band.',
  expectedBehavior:
    'The chart zooms to the months under the band and reports them.',
  code: '  zoom: { box: {}, pan: {} },',
  props: {
    zoom: { box: {}, pan: {} },
    setup: (chart, target) => {
      const write = note(target, 'No band drawn yet');
      chart.addEventListener('war-box-zoom', (event) => {
        const { x } = (event as CustomEvent<{ x: [string, string] }>).detail;
        write(`Zoomed to ${x[0]} to ${x[1]}`);
      });
    },
  },
});
