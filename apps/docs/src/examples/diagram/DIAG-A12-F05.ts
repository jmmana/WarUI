import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F05',
  title: 'Transactions',
  description: 'A transaction undoes as one labelled step.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let v = 0; const h = new DiagramHistory(); const add = (n: number, x: object = {}) => ({ label: `add ${n}`, execute: () => { v += n; }, undo: () => { v -= n; }, ...x }); h.transaction('Paste group', () => { h.execute(add(1)); h.execute(add(2)); }); const total = v; h.undo(); return { total, afterUndo: v, entries: h.list.length }; })());
  },
});
