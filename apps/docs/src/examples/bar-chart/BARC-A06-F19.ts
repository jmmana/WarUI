import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F19',
  title: 'Callouts without overlap',
  description: 'Callouts without overlap.',
  expectedBehavior: 'Two callouts on February stack instead of colliding.',
  code: "  annotationOptions: { collision: { avoidBars: true } }, annotations: [{ id: 'a', type: 'callout', text: 'Price change', anchor: { category: 'Feb' } }, { id: 'b', type: 'callout', text: 'New region', anchor: { category: 'Feb' } }],",
  props: {
    annotationOptions: { collision: { avoidBars: true } },
    annotations: [
      {
        id: 'a',
        type: 'callout',
        text: 'Price change',
        anchor: { category: 'Feb' },
      },
      {
        id: 'b',
        type: 'callout',
        text: 'New region',
        anchor: { category: 'Feb' },
      },
    ],
  },
});
