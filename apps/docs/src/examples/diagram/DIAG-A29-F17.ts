import { diagramLayoutInvariants } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F17',
  title: 'Layout invariants',
  description: 'diagramLayoutInvariants() finds overlaps, crossings and off-screen nodes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramLayoutInvariants([{ id: 'a', x: 0, y: 0, width: 50, height: 50 }, { id: 'b', x: 40, y: 0, width: 50, height: 50 }, { id: 'c', x: 500, y: 0, width: 50, height: 50 }], [{ from: { x: 0, y: 0 }, to: { x: 10, y: 10 } }, { from: { x: 0, y: 10 }, to: { x: 10, y: 0 } }], { width: 520, height: 100 }));
  },
});
