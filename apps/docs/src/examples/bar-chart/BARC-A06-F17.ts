import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F17',
  title: 'Shape annotations',
  description: 'Shape annotations.',
  expectedBehavior:
    'An arrow goes from January to April and an ellipse circles March.',
  code: "  annotations: [{ id: 'grow', type: 'arrow', start: { category: 'Jan' }, end: { category: 'Apr' } }, { id: 'ring', type: 'ellipse', start: { category: 'Mar', value: 75 }, end: { category: 'Apr', value: 55 } }],",
  props: {
    annotations: [
      {
        id: 'grow',
        type: 'arrow',
        start: { category: 'Jan' },
        end: { category: 'Apr' },
      },
      {
        id: 'ring',
        type: 'ellipse',
        start: { category: 'Mar', value: 75 },
        end: { category: 'Apr', value: 55 },
      },
    ],
  },
});
