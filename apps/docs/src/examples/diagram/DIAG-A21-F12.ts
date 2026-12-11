import { DiagramBatcher } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F12',
  title: 'Batched updates',
  description: 'DiagramBatcher renders once for many mutations.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let renders = 0; const b = new DiagramBatcher(() => { renders++; }); b.batch(() => { for (let i = 0; i < 100; i++) b.invalidate(); }); return { renders }; })());
  },
});
