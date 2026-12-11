import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F15',
  title: 'Nested transactions',
  description: 'Inner commits fold into the outer entry; inner rollbacks revert only themselves.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let v = 0; const h = new DiagramHistory(); const add = (n: number, x: object = {}) => ({ label: `add ${n}`, execute: () => { v += n; }, undo: () => { v -= n; }, ...x }); h.transaction('outer', () => { h.execute(add(1)); try { h.transaction('inner', () => { h.execute(add(10)); throw new Error('no'); }); } catch { /* rolled back */ } h.execute(add(2)); }); return { value: v, entries: h.list.map((e) => e.label) }; })());
  },
});
