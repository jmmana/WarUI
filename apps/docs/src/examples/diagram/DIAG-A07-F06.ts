import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F06',
  title: 'Lasso (freeform) selection',
  description: 'Dragging a freeform loop selects every node whose centre lies inside it.',
  expectedBehavior: 'Draw a loop around nodes on empty canvas; nodes with their centre inside are selected.',
  controls: [

  ],
  events: ['lasso-select', 'selection-change'],
  options: (values) => (({ tool: 'lasso' })),
});
