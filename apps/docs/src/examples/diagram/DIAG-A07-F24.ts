import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F24',
  title: 'Smart alignment guides',
  description: 'While resizing, edges and centres snap to other nodes and guide lines are drawn.',
  expectedBehavior: 'Drag a handle near the edge or centre of another node: a guide line appears and the size snaps.',
  controls: [
    { name: 'guideThreshold', label: 'Snap distance', type: 'number', default: 6, min: 1, max: 20 }
  ],
  events: ['transform-resize'],
  select: ['start'],
  options: (values) => (({ handles: true, guides: true, guideThreshold: Number(values.guideThreshold) })),
});
