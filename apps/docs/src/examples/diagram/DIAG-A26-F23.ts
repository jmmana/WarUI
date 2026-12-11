import { diagramReplayAt } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F23',
  title: 'Timeline replay',
  description: 'diagramReplayAt() rebuilds the diagram at any point.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([0, 1, 2].map((i) => diagramReplayAt([{ id: '1', user: 'bo', type: 'add' as const, target: 'n', patch: { x: 1 }, schemaVersion: 1, ts: 1 }, { id: '2', user: 'u', type: 'update' as const, target: 'n', patch: { x: 2 }, schemaVersion: 1, ts: 2 }], i).lastBy));
  },
});
