import { diagramResolveConflict } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F16',
  title: 'Manual conflict review',
  description: 'The manual policy holds both values for the user.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramResolveConflict({ id: '1', user: 'u', type: 'update' as const, target: 'n', patch: { c: 'mine' }, schemaVersion: 1, ts: 1 }, { id: '2', user: 'u', type: 'update' as const, target: 'n', patch: { c: 'theirs' }, schemaVersion: 1, ts: 2 }, 'manual'));
  },
});
