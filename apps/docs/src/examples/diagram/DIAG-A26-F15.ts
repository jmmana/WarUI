import { diagramResolveConflict } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F15',
  title: 'Conflict policies',
  description: 'diagramResolveConflict() applies last-writer, first-writer or merge.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['last-writer-wins', 'first-writer-wins', 'merge-fields'] as const).map((p) => diagramResolveConflict({ id: '1', user: 'u', type: 'update' as const, target: 'n', patch: { c: 1 }, schemaVersion: 1, ts: 1 }, { id: '2', user: 'u', type: 'update' as const, target: 'n', patch: { c: 2 }, schemaVersion: 1, ts: 2 }, p).result));
  },
});
