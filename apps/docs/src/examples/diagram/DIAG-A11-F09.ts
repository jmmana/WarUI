import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F09',
  title: 'Bring forward and send backward',
  description: 'One step up or down in the stack.',
  expectedBehavior:
    'Select a card and use the buttons; it passes one neighbour at a time.',
  controls: [],
  init(el) {
    el.select(['b']);
  },
  actions: (
    [
      ['Bring forward', 'forward'],
      ['Send backward', 'backward'],
    ] as const
  ).map(([label, action]) => ({ label, run: (el) => void el.arrange(action) })),
});
