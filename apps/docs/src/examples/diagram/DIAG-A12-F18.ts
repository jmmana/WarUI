import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F18',
  title: 'Persist history',
  description: 'serialize() and restore() rebuild commands through a registry.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let v = 0; const reg = { inc: (p: unknown) => ({ execute: () => { v += p as number; }, undo: () => { v -= p as number; } }) }; const h = new DiagramHistory(); h.execute({ type: 'inc', payload: 2, ...reg.inc(2) }); const r = DiagramHistory.restore(h.serialize(), reg); return { restored: r.depth }; })());
  },
});
