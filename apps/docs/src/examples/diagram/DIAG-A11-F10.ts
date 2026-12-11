import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F10',
  title: 'Bring to front and send to back',
  description: 'Jump to the top or bottom of the stack.',
  expectedBehavior: 'The selected card draws above or below every other card.',
  controls: [],
  init(el) {
    el.select(['b']);
  },
  actions: (
    [
      ['Bring to front', 'front'],
      ['Send to back', 'back'],
    ] as const
  ).map(([label, action]) => ({ label, run: (el) => void el.arrange(action) })),
});
