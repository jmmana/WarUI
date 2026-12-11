import { createDiagramTransformExample } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A07-F05',
  title: 'Rubber-band (marquee) selection',
  description: 'Dragging on empty canvas draws a rectangle that selects the nodes it touches.',
  expectedBehavior: 'Drag a rectangle over the nodes; they are selected. Shift adds to the selection. In contain mode only fully enclosed nodes are selected.',
  controls: [
    { name: 'marqueeMode', label: 'Mode', type: 'select', default: 'intersect', options: [{ value: 'intersect', label: 'intersect' }, { value: 'contain', label: 'contain' }] }
  ],
  events: ['marquee-select', 'selection-change'],
  options: (values) => (({ tool: 'marquee', marqueeMode: values.marqueeMode === 'contain' ? 'contain' : 'intersect' })),
});
