import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F22',
  title: 'Keyboard transform mode',
  description: 'Shift+Enter on a selection enters transform mode: arrows resize, R rotates, Escape leaves.',
  expectedBehavior: 'Select a node, press Shift+Enter, then arrows to resize (Shift for 10 units) and R to rotate.',
  controls: [

  ],
  events: ['transform-resize'],
  select: ['review'],
  options: (values) => (({ keyboardMode: true })),
});
