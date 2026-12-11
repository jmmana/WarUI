import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F17',
  title: 'Redo stack policy',
  description: 'A new edit after undo discards redo; keepRedo reports what was dropped.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let v = 0; const h = new DiagramHistory({ keepRedo: true }); const add = (n: number, x: object = {}) => ({ label: `add ${n}`, execute: () => { v += n; }, undo: () => { v -= n; }, ...x }); h.execute(add(1)); h.execute(add(2)); h.undo(); h.execute(add(3)); return { redo: h.depth.redo, dropped: h.discardedRedo }; })());
  },
});
