import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F12',
  title: 'Keyboard shortcuts for arrange',
  description:
    'Ctrl+] and Ctrl+[ step the stack; add Shift to jump to the ends.',
  expectedBehavior:
    'Focus the diagram, select a card and press the shortcuts; the order readout changes.',
  controls: [],
  init(el) {
    el.select(['c']);
  },
  actions: [],
});
