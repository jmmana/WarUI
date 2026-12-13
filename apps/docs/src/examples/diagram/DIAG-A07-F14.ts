import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F14',
  title: 'Group transform of multi-selection',
  description: 'Handles around several selected nodes scale the whole group together.',
  expectedBehavior: 'Select all nodes, then drag a handle of the shared frame: positions and sizes scale together.',
  controls: [

  ],
  events: ['transform-resize'],
  select: ['start', 'review', 'finish'],
  options: (values) => (({ handles: true, groupTransform: true })),
});
