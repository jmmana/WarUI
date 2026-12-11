import { DiagramRemoteApplier } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F03',
  title: 'Apply remote operations',
  description: 'DiagramRemoteApplier updates the model and ignores duplicates.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const model = new Map<string, Record<string, unknown>>(); const a = new DiagramRemoteApplier(model); const n = a.apply([{ id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }, { id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }]); return { applied: n, model: [...model] }; })());
  },
});
