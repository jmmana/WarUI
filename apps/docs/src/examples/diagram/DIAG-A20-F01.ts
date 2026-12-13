import { DIAGRAM_LIFECYCLE, DiagramLifecycle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F01',
  title: 'Lifecycle events',
  description: 'DiagramLifecycle enforces the documented order.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const l = new DiagramLifecycle(); const early = l.advance('ready'); DIAGRAM_LIFECYCLE.forEach((s) => l.advance(s)); return { early, log: l.log }; })());
  },
});
