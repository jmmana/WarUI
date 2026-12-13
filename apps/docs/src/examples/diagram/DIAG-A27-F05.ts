import { DiagramExternalStore } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F05',
  title: 'Hooks over an external store',
  description: 'DiagramExternalStore gives getSnapshot and subscribe for hook adapters.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const s = new DiagramExternalStore({ selection: ['a'], zoom: 1 }); const sel = s.select((v) => v.selection); let calls = 0; sel.subscribe(() => calls++); s.set({ selection: ['b'], zoom: 1 }); return { selection: sel.getSnapshot(), calls }; })());
  },
});
