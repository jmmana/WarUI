import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F11',
  title: 'Resize handles with size limits',
  description: 'A selected node shows eight resize handles; sizes respect each node minimum and maximum.',
  expectedBehavior: 'Select a node and drag a handle. The size never drops below the minimum width.',
  controls: [
    { name: 'minWidth', label: 'Minimum width', type: 'number', default: 100, min: 20, max: 300 }
  ],
  events: ['transform-resize'],
  select: ['review'],
  options: (values) => (({ handles: true })),
  apply(element, values) {
    element.model.updateNode('review', { minWidth: Number(values.minWidth), minHeight: 40 });
  },
});
