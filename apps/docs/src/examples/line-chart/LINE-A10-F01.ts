import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A10-F01',
  title: 'Mouse wheel zoom',
  description: 'The wheel zooms the months around the cursor.',
  expectedBehavior:
    'Scrolling over the plot zooms in or out; with all months shown, scrolling out moves the page.',
  code: "  zoom: { wheel: { speed: 0.2 }, anchor: 'cursor' },",
  props: {
    zoom: { wheel: { speed: 0.2 }, anchor: 'cursor' },
    setup: (chart, target) => {
      const write = note(target, 'Showing all months');
      chart.addEventListener('war-viewport-change', (event) => {
        const { x } = (event as CustomEvent<{ x: [string, string] }>).detail;
        write(`Showing ${x[0]} to ${x[1]}`);
      });
    },
  },
});
