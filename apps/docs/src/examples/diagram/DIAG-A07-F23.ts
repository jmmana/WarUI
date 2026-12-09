import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F23',
  title: 'Cancelable and validating interaction events',
  description: 'war-before-node-move can veto a nudge.',
  expectedBehavior: 'With veto on, Nudge returns 0 and nothing moves.',
  controls: [
    { name: 'veto', label: 'Veto moves', type: 'checkbox', default: true },
  ],
  init(el) {
    el.select(['b']);
  },
  apply: (el, v) => {
    const anyEl = el as unknown as { __veto?: boolean; __wired?: boolean };
    anyEl.__veto = v.veto === true;
    if (anyEl.__wired) return;
    anyEl.__wired = true;
    el.addEventListener('war-before-node-move', (event) => {
      if (anyEl.__veto) event.preventDefault();
    });
  },
  readout: (el) => `b at ${el.model.getNode('b')?.x}`,
  actions: [{ label: 'Nudge b', run: (el) => void el.nudge(20, 0) }],
});
