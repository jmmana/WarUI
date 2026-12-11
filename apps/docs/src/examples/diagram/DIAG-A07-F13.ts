import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F13',
  title: 'Rotation handle with angle snapping',
  description: 'A rotation handle above the node turns it; the angle snaps to a step (Shift forces 15 degrees).',
  expectedBehavior: 'Drag the round handle above the selected node. The angle snaps to the chosen step.',
  controls: [
    { name: 'angleSnap', label: 'Angle snap (degrees)', type: 'number', default: 15, min: 0, max: 90 }
  ],
  events: ['transform-rotate'],
  select: ['review'],
  options: (values) => (({ rotate: true, angleSnap: Number(values.angleSnap) })),
});
