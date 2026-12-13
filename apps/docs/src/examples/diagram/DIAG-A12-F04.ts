import { DiagramHistory } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F04',
  title: 'History limit',
  description: 'The oldest entries are discarded first.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let v = 0; const h = new DiagramHistory({ limit: 3 }); const add = (n: number, x: object = {}) => ({ label: `add ${n}`, execute: () => { v += n; }, undo: () => { v -= n; }, ...x }); for (let i = 1; i <= 5; i++) h.execute(add(i)); return { depth: h.depth, labels: h.list.map((e) => e.label) }; })());
  },
});
