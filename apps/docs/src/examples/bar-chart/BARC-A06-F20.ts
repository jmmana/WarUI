import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F20',
  title: 'Annotation events',
  description: 'Annotation events.',
  expectedBehavior: 'Click the line or the note and read the event.',
  code: "  referenceLines: [{ id: 'goal', value: 70, tooltip: 'Quarter goal' }], annotations: [{ id: 'note', type: 'text', text: 'Click me', anchor: { category: 'Feb' } }], onEvent: 'war-annotation-click',",
  props: {
    referenceLines: [{ id: 'goal', value: 70, tooltip: 'Quarter goal' }],
    annotations: [
      {
        id: 'note',
        type: 'text',
        text: 'Click me',
        anchor: { category: 'Feb' },
      },
    ],
    onEvent: 'war-annotation-click',
  },
});
