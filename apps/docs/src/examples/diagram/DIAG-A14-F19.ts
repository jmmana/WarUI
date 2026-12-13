import { diagramApplyDeltas } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F19',
  title: 'Real-time deltas',
  description: 'diagramApplyDeltas() applies add, update and remove deltas.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramApplyDeltas([{ id: 'a', text: 'x' }, { id: 'b' }], [{ op: 'update', id: 'a', patch: { text: 'live' } }, { op: 'remove', id: 'b' }, { op: 'add', item: { id: 'c' } }]));
  },
});
