import { DiagramKeymap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F24',
  title: 'Keymap export and storage',
  description: 'Only differences from defaults are exported and persisted.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const k = new DiagramKeymap(); k.bind({ command: 'bold', key: 'b', context: 'label' }); const store = new Map<string, string>(); k.save({ setItem: (a, b) => void store.set(a, b) }); return { exported: k.export(), loaded: new DiagramKeymap().load({ getItem: (a) => store.get(a) ?? null }) }; })());
  },
});
