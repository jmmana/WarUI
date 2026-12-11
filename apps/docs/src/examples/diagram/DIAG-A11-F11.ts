import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F11',
  title: 'Z-order with multi-selection',
  description: 'Several cards move together and keep their relative order.',
  expectedBehavior: 'Select two cards; they move as a block.',
  controls: [],
  init(el) {
    el.select(['b', 'd']);
  },
  actions: (
    [
      ['Bring forward', 'forward'],
      ['Send to back', 'back'],
      ['Bring to front', 'front'],
    ] as const
  ).map(([label, action]) => ({ label, run: (el) => void el.arrange(action) })),
});
