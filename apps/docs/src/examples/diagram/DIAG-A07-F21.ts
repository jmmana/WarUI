import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F21',
  title: 'Keyboard element traversal and selection',
  description:
    'Home and End jump to the first and last node; Ctrl+Space toggles the focused node.',
  expectedBehavior:
    'Tab into the diagram, use arrows to move, Home/End to jump and Ctrl+Space to build a selection.',
  controls: [],
  init(el) {
    el.selectionMode = 'multiple';
  },
});
