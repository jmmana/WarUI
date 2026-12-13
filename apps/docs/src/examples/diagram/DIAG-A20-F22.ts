import { DiagramModelApi } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F22',
  title: 'Versioned JSON and checkpoints',
  description: 'toJSON() and load() round-trip; getChangesSince() lists changes after a checkpoint.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const api = new DiagramModelApi(); api.addNode({ id: 'a' }); api.checkpoint('saved'); api.addNode({ id: 'b' }); api.updateNode('a', { x: 5 }); const json = api.toJSON(); const copy = new DiagramModelApi(); copy.load(json); return { since: api.getChangesSince('saved'), same: copy.toJSON() === json }; })());
  },
});
