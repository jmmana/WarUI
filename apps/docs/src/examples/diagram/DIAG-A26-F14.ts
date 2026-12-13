import { diagramComposeOps, diagramTransformOp } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F14',
  title: 'Operational transform',
  description: 'diagramTransformOp() and diagramComposeOps() adjust concurrent operations.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramTransformOp({ id: '1', user: 'u', type: 'update' as const, target: 'n', patch: { x: 1, y: 1 }, schemaVersion: 1, ts: 1 }, { id: '2', user: 'u', type: 'update' as const, target: 'n', patch: { x: 2 }, schemaVersion: 1, ts: 2 }), diagramComposeOps({ id: '1', user: 'u', type: 'update' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }, { id: '2', user: 'u', type: 'update' as const, target: 'n', patch: { y: 2 }, schemaVersion: 1, ts: 1 })]);
  },
});
