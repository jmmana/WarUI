import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F12',
  title: 'Aspect ratio lock and centre resize',
  description: 'Aspect lock keeps proportions while resizing; centre resize grows the node around its centre.',
  expectedBehavior: 'Drag a corner handle. With aspect lock the ratio is kept; with centre resize the node stays centred. Shift and Alt toggle each for one drag.',
  controls: [
    { name: 'keepAspect', label: 'Lock aspect ratio', type: 'checkbox', default: true },
    { name: 'centerResize', label: 'Resize from centre', type: 'checkbox', default: false }
  ],
  events: ['transform-resize'],
  select: ['review'],
  options: (values) => (({ handles: true, keepAspect: values.keepAspect === true, centerResize: values.centerResize === true })),
});
