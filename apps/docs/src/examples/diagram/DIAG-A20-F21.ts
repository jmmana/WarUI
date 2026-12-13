import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F21',
  title: 'History API',
  description: 'DiagramHistory exposes undo, redo, canUndo and labelled entries.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let v = 0; const h = new DiagramHistory(); h.execute({ label: 'Add', execute: () => { v++; }, undo: () => { v--; } }); h.undo(); return { v, canRedo: h.canRedo, entries: h.list }; })());
  },
});
