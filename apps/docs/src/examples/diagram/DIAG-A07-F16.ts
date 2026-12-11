import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F16',
  title: 'Configurable handles and touch hit areas',
  description: 'Handles get a larger invisible hit area for touch and pen input.',
  expectedBehavior: 'Touch or pen on a handle uses the touch hit size, a mouse uses the visible size.',
  controls: [
    { name: 'touchHandleSize', label: 'Touch hit size', type: 'number', default: 44, min: 16, max: 80 }
  ],
  events: ['transform-resize'],
  select: ['review'],
  options: (values) => (({ handles: true, touchHandleSize: Number(values.touchHandleSize) })),
});
