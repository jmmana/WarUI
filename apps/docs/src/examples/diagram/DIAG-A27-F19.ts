import { diagramApplyChangeSet, diagramAtom, diagramDiff } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F19',
  title: 'Shared ChangeSet contract',
  description: 'The same change set works for signals, stores and runes through diagramAtom().',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const model = diagramAtom([{ id: 'a', x: 1 }, { id: 'b', x: 2 }]); model.update((m) => diagramApplyChangeSet(m, diagramDiff([{ id: 'a', x: 1 }, { id: 'b', x: 2 }], [{ id: 'a', x: 9 }, { id: 'c', x: 3 }]))); return model.get(); })());
  },
});
