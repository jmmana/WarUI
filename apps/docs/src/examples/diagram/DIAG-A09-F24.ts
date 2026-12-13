import { DiagramTransaction } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F24',
  title: 'Undoable group transactions',
  description: 'DiagramTransaction groups compound operations into one undo step.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const t = new DiagramTransaction(0); t.begin(); t.apply((s) => s + 1); t.apply((s) => s + 1); t.commit(); const v = t.state; return { afterCommit: v, afterUndo: t.undo() }; })());
  },
});
