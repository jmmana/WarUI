import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A10-F02',
  title: 'Drag to pan',
  description: 'Drag the plot to move the months in view.',
  expectedBehavior:
    'The window follows the mouse and keeps its width; a click still works and touch scrolls the page.',
  code: "  zoom: { pan: {} },\n  viewport: { x: ['Mar', 'Aug'] },",
  props: {
    zoom: { pan: {} },
    viewport: { x: ['Mar', 'Aug'] },
    setup: (chart, target) => {
      const write = note(target, 'Not dragged yet');
      chart.addEventListener('war-pan', (event) => {
        const { x } = (event as CustomEvent<{ x: [string, string] }>).detail;
        write(`Showing ${x[0]} to ${x[1]}`);
      });
    },
  },
});
