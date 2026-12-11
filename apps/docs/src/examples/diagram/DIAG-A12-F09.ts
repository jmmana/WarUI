import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F09',
  title: 'Command merge strategy',
  description: 'A merge handler decides how compatible commands collapse.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let v = 0; const h = new DiagramHistory(); const add = (n: number, x: object = {}) => ({ label: `add ${n}`, execute: () => { v += n; }, undo: () => { v -= n; }, ...x }); h.execute(add(1, { mergeKey: 's', merge: () => true })); h.execute(add(1, { mergeKey: 's', merge: () => true })); return { entries: h.list.length, value: v }; })());
  },
});
