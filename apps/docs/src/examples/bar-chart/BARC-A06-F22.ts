import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F22',
  title: 'Draggable annotations',
  description: 'Draggable annotations.',
  expectedBehavior: 'Drag the note; it re-anchors to the nearest month.',
  code: "  annotations: [{ id: 'n', type: 'callout', text: 'Drag me', draggable: true, anchor: { category: 'Jan', value: 50 } }], onEvent: 'war-annotation-drag-end',",
  props: {
    annotations: [
      {
        id: 'n',
        type: 'callout',
        text: 'Drag me',
        draggable: true,
        anchor: { category: 'Jan', value: 50 },
      },
    ],
    onEvent: 'war-annotation-drag-end',
  },
});
