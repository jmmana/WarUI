import { DiagramOpBatcher } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F24',
  title: 'Batching and throttling',
  description: 'DiagramOpBatcher groups operations and reports metrics.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let t = 0; const b = new DiagramOpBatcher(() => {}, 100, () => t); b.add({ id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }); t = 10; b.add({ id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }); b.add({ id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }); t = 200; b.flush(); return b.metrics; })());
  },
});
