import { diagramApplyChangeSet, diagramDiff } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F20',
  title: 'Forward and inverse patches',
  description: 'Patches carry inverses so undo can live in the app store.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const a = [{ id: 'a', x: 1 }, { id: 'b', x: 2 }]; const cs = diagramDiff([{ id: 'a', x: 1 }, { id: 'b', x: 2 }], [{ id: 'a', x: 9 }, { id: 'c', x: 3 }]); const forward = diagramApplyChangeSet(a, cs); return { cs, forward, back: diagramApplyChangeSet(forward, cs, true) }; })());
  },
});
