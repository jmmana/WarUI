import { diagramInverseOp } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F12',
  title: 'Local undo',
  description: 'diagramInverseOp() builds an inverse that respects remote changes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramInverseOp({ id: '1', user: 'u', type: 'update' as const, target: 'n', patch: { x: 5, y: 6 }, schemaVersion: 1, ts: 1 }, { x: 1, y: 2 }, [{ id: '2', user: 'u', type: 'update' as const, target: 'n', patch: { y: 99 }, schemaVersion: 1, ts: 1 }]));
  },
});
