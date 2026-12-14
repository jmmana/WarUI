import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F15',
  title: 'Customisable selection adorners',
  description: 'Handle size and the frame around the selection are configurable.',
  expectedBehavior: 'Change the handle size; the selection handles redraw at the new size.',
  controls: [
    { name: 'handleSize', label: 'Handle size', type: 'number', default: 8, min: 4, max: 24 }
  ],
  events: ['transform-resize'],
  select: ['review'],
  options: (values) => (({ handles: true, rotate: true, handleSize: Number(values.handleSize) })),
});
